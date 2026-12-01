#!/usr/bin/env node
// Goal Budget Planner: reads and writes one small settings file in the user's config folder.
// Local only. No network. Node built-ins only.
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export interface Settings {
  setupDone: boolean;
  alwaysOn: boolean;
  thresholdTokens: number;
  budgetMultiplier: number;
  verifierOverheadTokens: number;
}

export const DEFAULTS: Settings = Object.freeze({
  setupDone: false,
  alwaysOn: false,
  thresholdTokens: 5000,
  budgetMultiplier: 2,
  verifierOverheadTokens: 30000
});

export function settingsPath(env: Record<string, string | undefined> = process.env): string {
  const base = env.XDG_CONFIG_HOME ?? join(env.HOME ?? homedir(), ".config");
  return join(base, "goal-budget-planner", "settings.json");
}

function check(key: keyof Settings, value: unknown): boolean | number {
  if (key === "setupDone" || key === "alwaysOn") {
    if (typeof value !== "boolean") throw new Error(`${key} must be true or false`);
    return value;
  }
  if (typeof value !== "number" || !Number.isFinite(value)) throw new Error(`${key} must be a number`);
  if (key === "budgetMultiplier") {
    if (value < 1 || value > 10) throw new Error("budgetMultiplier must be between 1 and 10");
    return value;
  }
  if (!Number.isInteger(value) || value < 0 || value > 10_000_000) throw new Error(`${key} must be a whole number of tokens from 0 to 10,000,000`);
  return value;
}

function isKey(key: string): key is keyof Settings {
  return Object.hasOwn(DEFAULTS, key);
}

function merge(base: Settings, patch: Record<string, unknown>): Settings {
  const next: Record<string, boolean | number> = { ...base };
  for (const [key, value] of Object.entries(patch)) {
    if (isKey(key)) next[key] = check(key, value);
  }
  return next as unknown as Settings;
}

export function readSettings(path: string): { settings: Settings; source: "file" | "defaults"; problem?: string } {
  let raw: string;
  try {
    raw = readFileSync(path, "utf8");
  } catch {
    return { settings: { ...DEFAULTS }, source: "defaults" };
  }
  try {
    return { settings: merge(DEFAULTS, JSON.parse(raw) as Record<string, unknown>), source: "file" };
  } catch (error) {
    return { settings: { ...DEFAULTS }, source: "defaults", problem: `Settings file could not be read (${error instanceof Error ? error.message : String(error)}). Using defaults.` };
  }
}

export function writeSettings(path: string, patch: Partial<Settings>): { ok: boolean; settings: Settings; problem?: string } {
  const settings = merge(readSettings(path).settings, patch as Record<string, unknown>);
  try {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, JSON.stringify(settings, null, 2) + "\n");
    return { ok: true, settings };
  } catch (error) {
    return { ok: false, settings, problem: `Settings could not be written to ${path} (${error instanceof Error ? error.message : String(error)}). They apply to this session only.` };
  }
}

export function parseAssignments(args: string[]): Partial<Settings> {
  const patch: Record<string, boolean | number> = {};
  for (const arg of args) {
    const at = arg.indexOf("=");
    const key = at < 0 ? arg : arg.slice(0, at);
    const raw = at < 0 ? "" : arg.slice(at + 1);
    if (!isKey(key)) throw new Error(`Unknown setting: ${key}`);
    const value: unknown = raw === "true" ? true : raw === "false" ? false : raw.trim() === "" ? raw : Number(raw);
    patch[key] = check(key, value);
  }
  return patch as Partial<Settings>;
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
  const path = settingsPath();
  if (argv[0] === "get") {
    process.stdout.write(JSON.stringify({ path, ...readSettings(path) }) + "\n");
    return;
  }
  if (argv[0] === "set" && argv.length > 1) {
    process.stdout.write(JSON.stringify({ path, ...writeSettings(path, parseAssignments(argv.slice(1))) }) + "\n");
    return;
  }
  throw new Error("Usage: settings.mjs get | set key=value [key=value ...]");
}

if (isMain()) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  }
}
