#!/usr/bin/env node
// Goal Budget Planner: reads real token counts from local Codex session logs.
// Local only. Reads token totals and nothing else. No network. Node built-ins only.
import { closeSync, existsSync, openSync, readFileSync, readSync, readdirSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
const RECENT_DAYS = 7;
const HEAD_BYTES = 8192;
const TAIL_BYTES = 4 * 1024 * 1024;
/** The last `bytes` of a file as text. Session logs can be very large. */
function readTail(file, bytes) {
    const size = statSync(file).size;
    const length = Math.min(size, bytes);
    const fd = openSync(file, "r");
    try {
        const buffer = Buffer.alloc(length);
        readSync(fd, buffer, 0, length, size - length);
        return buffer.toString("utf8");
    }
    finally {
        closeSync(fd);
    }
}
/** A rough count for when no log is available: about four characters per token. */
export function roughTokens(text) {
    return Math.ceil(text.length / 4);
}
function num(value) {
    return typeof value === "number" && Number.isFinite(value) ? value : 0;
}
/** The last token_count event in one session log, or null when there is none. */
export function readRolloutTotals(file, tailBytes = TAIL_BYTES) {
    const tail = totalsIn(readTail(file, tailBytes));
    return tail ?? (statSync(file).size > tailBytes ? totalsIn(readFileSync(file, "utf8")) : null);
}
function totalsIn(text) {
    let last = null;
    for (const line of text.split("\n")) {
        if (!line.includes("total_token_usage"))
            continue;
        try {
            const parsed = JSON.parse(line);
            const usage = parsed.payload?.info?.total_token_usage;
            if (!usage)
                continue;
            last = { input: num(usage.input_tokens), cachedInput: num(usage.cached_input_tokens), output: num(usage.output_tokens), reasoning: num(usage.reasoning_output_tokens), threads: 1 };
        }
        catch {
            // A broken or partly written line is skipped.
        }
    }
    return last;
}
function dayDirs(codexHome) {
    const root = join(codexHome, "sessions");
    const dirs = [];
    const list = (dir) => (existsSync(dir) ? readdirSync(dir).sort() : []);
    for (const y of list(root))
        for (const m of list(join(root, y)))
            for (const d of list(join(root, y, m)))
                dirs.push(join(root, y, m, d));
    return dirs;
}
function head(file) {
    const fd = openSync(file, "r");
    try {
        const buffer = Buffer.alloc(HEAD_BYTES);
        return buffer.toString("utf8", 0, readSync(fd, buffer, 0, HEAD_BYTES, 0));
    }
    finally {
        closeSync(fd);
    }
}
/** The thread's own log, then the logs of sub-agents it started in the last few days. */
export function findRollouts(codexHome, threadId) {
    const days = dayDirs(codexHome);
    const own = [];
    const children = [];
    days.forEach((dir, index) => {
        for (const name of readdirSync(dir).sort()) {
            if (!name.endsWith(".jsonl"))
                continue;
            const file = join(dir, name);
            if (name.endsWith(`-${threadId}.jsonl`)) {
                own.push(file);
            }
            else if (index >= days.length - RECENT_DAYS && head(file).includes(`"parent_thread_id":"${threadId}"`)) {
                children.push(file);
            }
        }
    });
    return [...own, ...children];
}
export function sessionTotals(codexHome, threadId) {
    const files = findRollouts(codexHome, threadId);
    if (files.length === 0)
        return null;
    const sum = { input: 0, cachedInput: 0, output: 0, reasoning: 0, threads: 0 };
    for (const file of files) {
        const t = readRolloutTotals(file);
        if (!t)
            continue;
        sum.input += t.input;
        sum.cachedInput += t.cachedInput;
        sum.output += t.output;
        sum.reasoning += t.reasoning;
        sum.threads += 1;
    }
    return sum.threads === 0 ? null : sum;
}
export function diffTotals(now, mark) {
    return {
        input: now.input - mark.input,
        cachedInput: now.cachedInput - mark.cachedInput,
        output: now.output - mark.output,
        reasoning: now.reasoning - mark.reasoning,
        threads: now.threads
    };
}
function isMain() {
    const entry = process.argv[1];
    if (!entry)
        return false;
    try {
        return realpathSync(entry) === realpathSync(fileURLToPath(import.meta.url));
    }
    catch {
        return false;
    }
}
function unavailable(reason) {
    process.stdout.write(JSON.stringify({
        source: "unavailable", reason, advice: "Use goal usage for tokens and say the price is approximate."
    }) + "\n");
}
function validTotals(value) {
    if (value === null || typeof value !== "object")
        return false;
    const { input, cachedInput, output, reasoning, threads } = value;
    return [input, cachedInput, output, reasoning, threads].every(n => Number.isSafeInteger(n) && n >= 0)
        && cachedInput <= input && reasoning <= output && threads > 0;
}
function readMark(file) {
    try {
        const data = JSON.parse(readFileSync(file, "utf8"));
        return validTotals(data) ? data : null;
    }
    catch {
        return null;
    }
}
function main(argv) {
    const mode = argv[0];
    if (mode === "--rough") {
        const tokens = argv.slice(1).reduce((sum, file) => sum + roughTokens(readFileSync(file, "utf8")), 0);
        process.stdout.write(JSON.stringify({ source: "rough count, not from Codex", tokens }) + "\n");
        return;
    }
    if (mode !== "--mark" && mode !== "--report")
        throw new Error("Usage: usage.mjs --mark | --report | --rough <file>...");
    const threadId = process.env.CODEX_THREAD_ID;
    const codexHome = process.env.CODEX_HOME ?? join(homedir(), ".codex");
    const totals = threadId ? sessionTotals(codexHome, threadId) : null;
    if (!threadId || !totals) {
        unavailable(threadId ? "No session log found for this thread." : "CODEX_THREAD_ID is not set.");
        return;
    }
    const markFile = join(tmpdir(), `goal-budget-planner-${threadId}.json`);
    if (mode === "--mark") {
        let saved = true;
        try {
            writeFileSync(markFile, JSON.stringify(totals));
        }
        catch {
            saved = false;
        }
        process.stdout.write(JSON.stringify({ source: "Codex session log", marked: saved, totals }) + "\n");
        return;
    }
    const mark = readMark(markFile);
    if (!mark) {
        unavailable("The start mark is missing or unreadable.");
        return;
    }
    const used = diffTotals(totals, mark);
    if (totals.threads < mark.threads || !validTotals(used)) {
        unavailable("The session counters no longer yield a valid split from the start mark.");
        return;
    }
    process.stdout.write(JSON.stringify({
        source: "Codex session log",
        since: "the mark taken at the start of this run",
        input: used.input, cached: used.cachedInput, output: used.output, reasoning: used.reasoning,
        newWork: used.input - used.cachedInput + used.output,
        threads: used.threads
    }) + "\n");
}
if (isMain()) {
    try {
        main(process.argv.slice(2));
    }
    catch (error) {
        process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
        process.exitCode = 1;
    }
}
