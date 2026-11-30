#!/usr/bin/env node
// Goal Budget Planner: turns token counts into dollars from a dated price table.
// Local only. No network. Node built-ins only.
import { closeSync, existsSync, openSync, readFileSync, readSync, readdirSync, realpathSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export interface ModelPrice { input: number; cached_input: number; output: number }
export interface PriceTable { date: string; source: string; unit: string; models: Record<string, ModelPrice> }
export interface Usage { input: number; cachedInput: number; output: number }
export interface Price { usd: number | null; approximate: boolean; model: string; tableDate: string; reason?: string }

const PER = 1_000_000;
// Share of a bare token total priced as input when no split is known.
const BLEND_INPUT = 0.75;

function unknown(table: PriceTable, model: string): Price {
  return { usd: null, approximate: true, model, tableDate: table.date, reason: `Model "${model}" is not in the price table dated ${table.date}. Showing tokens only.` };
}

/** Prices a real split. `input` is all input tokens, cached ones included. */
export function priceUsage(table: PriceTable, model: string, usage: Usage): Price {
  if (usage.cachedInput > usage.input) throw new Error("cached input cannot be larger than input");
  const rate = table.models[model];
  if (!rate) return unknown(table, model);
  const usd = ((usage.input - usage.cachedInput) * rate.input + usage.cachedInput * rate.cached_input + usage.output * rate.output) / PER;
  return { usd, approximate: false, model, tableDate: table.date };
}

/** Prices a bare total at a blended rate. Always approximate. */
export function priceTotal(table: PriceTable, model: string, total: number): Price {
  const rate = table.models[model];
  if (!rate) return unknown(table, model);
  const usd = (total * (BLEND_INPUT * rate.input + (1 - BLEND_INPUT) * rate.output)) / PER;
  return { usd, approximate: true, model, tableDate: table.date };
}

export function formatUsd(usd: number | null): string {
  if (usd === null) return "price unknown";
  if (usd < 0.01) return "under $0.01";
  return `about $${usd.toFixed(2)}`;
}

/** Budget is the estimate times the multiplier, rounded up to a thousand tokens. */
export function budgetFor(estimate: number, multiplier = 2): number {
  if (!Number.isFinite(estimate) || estimate <= 0) throw new Error("estimate must be a positive number of tokens");
  return Math.ceil((estimate * multiplier) / 1000) * 1000;
}


/** The last `bytes` of a file as text. Session logs can be very large. */
function readTail(file: string, bytes: number): string {
  const size = statSync(file).size;
  const length = Math.min(size, bytes);
  const fd = openSync(file, "r");
  try {
    const buffer = Buffer.alloc(length);
    readSync(fd, buffer, 0, length, size - length);
    return buffer.toString("utf8");
  } finally {
    closeSync(fd);
  }
}

function threadLog(codexHome: string, threadId: string): string | null {
  const root = join(codexHome, "sessions");
  const list = (dir: string): string[] => (existsSync(dir) ? readdirSync(dir).sort().reverse() : []);
  for (const y of list(root)) for (const m of list(join(root, y))) for (const d of list(join(root, y, m))) {
    const hit = list(join(root, y, m, d)).find((name) => name.endsWith(`-${threadId}.jsonl`));
    if (hit) return join(root, y, m, d, hit);
  }
  return null;
}

/** The model id this session really uses: from its log, else from config.toml. Never a guess. */
export function detectModel(codexHome: string, threadId: string | undefined): string | null {
  const log = threadId ? threadLog(codexHome, threadId) : null;
  if (log) {
    const found = [...readTail(log, 4 * 1024 * 1024).matchAll(/"model":"([^"]+)"/g)].pop();
    if (found?.[1]) return found[1];
  }
  const config = join(codexHome, "config.toml");
  if (existsSync(config)) {
    const line = readFileSync(config, "utf8").match(/^model\s*=\s*"([^"]+)"/m);
    if (line?.[1]) return line[1];
  }
  return null;
}

function numberArg(args: Map<string, string>, key: string): number | undefined {
  const raw = args.get(key);
  if (raw === undefined) return undefined;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0) throw new Error(`--${key} must be a number of tokens`);
  return value;
}

function isMain(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  try {
    return realpathSync(entry) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

function main(argv: string[]): void {
  const args = new Map<string, string>();
  for (let i = 0; i < argv.length; i += 2) {
    const key = argv[i];
    const value = argv[i + 1];
    if (!key?.startsWith("--") || value === undefined) {
      throw new Error("Usage: cost.mjs [--model <id>] (--total <n> | --input <n> --cached <n> --output <n>) [--estimate <n> --multiplier <n>] [--prices <file>]");
    }
    args.set(key.slice(2), value);
  }
  const here = dirname(fileURLToPath(import.meta.url));
  const table = JSON.parse(readFileSync(args.get("prices") ?? join(here, "..", "references", "prices.json"), "utf8")) as PriceTable;
  // The model is read from the session unless one is given. A model cannot reliably name its own id.
  const detected = detectModel(process.env.CODEX_HOME ?? join(homedir(), ".codex"), process.env.CODEX_THREAD_ID);
  const model = args.get("model") ?? detected ?? "unknown";
  const out: Record<string, unknown> = { model, modelFrom: args.has("model") ? "argument" : detected ? "session" : "not found", tableDate: table.date, label: "API list price equivalent" };
  const estimate = numberArg(args, "estimate");
  if (estimate !== undefined) {
    const budget = budgetFor(estimate, numberArg(args, "multiplier") ?? 2);
    const e = priceTotal(table, model, estimate);
    const b = priceTotal(table, model, budget);
    Object.assign(out, { estimateTokens: estimate, budgetTokens: budget, estimatePrice: formatUsd(e.usd), budgetPrice: formatUsd(b.usd), approximate: true, reason: e.reason });
  }
  const total = numberArg(args, "total");
  const input = numberArg(args, "input");
  if (input !== undefined) {
    const p = priceUsage(table, model, { input, cachedInput: numberArg(args, "cached") ?? 0, output: numberArg(args, "output") ?? 0 });
    Object.assign(out, { price: formatUsd(p.usd), usd: p.usd, approximate: p.approximate, reason: p.reason });
  } else if (total !== undefined) {
    const p = priceTotal(table, model, total);
    Object.assign(out, { price: formatUsd(p.usd), usd: p.usd, approximate: p.approximate, reason: p.reason });
  }
  process.stdout.write(JSON.stringify(out) + "\n");
}

if (isMain()) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  }
}
