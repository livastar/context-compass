import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { appendFileSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { diffTotals, findRollouts, readRolloutTotals, roughTokens, sessionTotals } from "../src/goal-budget-planner/usage.js";

function tokenLine(input: number, cached: number, output: number, reasoning = 0): string {
  return JSON.stringify({
    type: "event_msg",
    payload: {
      type: "token_count",
      info: { total_token_usage: { input_tokens: input, cached_input_tokens: cached, output_tokens: output, reasoning_output_tokens: reasoning, total_tokens: input + output } }
    }
  });
}

function home(): string {
  const root = mkdtempSync(join(tmpdir(), "gbp-usage-"));
  const day = join(root, "sessions", "2026", "11", "30");
  mkdirSync(day, { recursive: true });
  writeFileSync(join(day, "rollout-2026-11-30T10-00-00-parent-1.jsonl"),
    [JSON.stringify({ type: "session_meta", payload: { id: "parent-1" } }), tokenLine(100, 50, 5), "not json", tokenLine(1000, 800, 40, 7)].join("\n") + "\n");
  writeFileSync(join(day, "rollout-2026-11-30T10-01-00-child-1.jsonl"),
    [JSON.stringify({ type: "session_meta", payload: { id: "child-1", source: { parent_thread_id: "parent-1" } } }), tokenLine(300, 100, 20)].join("\n") + "\n");
  writeFileSync(join(day, "rollout-2026-11-30T10-02-00-other-9.jsonl"),
    [JSON.stringify({ type: "session_meta", payload: { id: "other-9", source: { parent_thread_id: "someone-else" } } }), tokenLine(9999, 0, 9999)].join("\n") + "\n");
  return root;
}

function runUsage(root: string, mode: "--mark" | "--report"): Record<string, unknown> {
  const cli = "plugins/goal-budget-planner/skills/goal-budget-planner/scripts/usage.mjs";
  return JSON.parse(execFileSync(process.execPath, [cli, mode], {
    encoding: "utf8",
    env: { ...process.env, CODEX_HOME: root, CODEX_THREAD_ID: "parent-1", TMPDIR: root, TEMP: root, TMP: root }
  })) as Record<string, unknown>;
}

describe("goal-budget-planner usage", () => {
  it("counts roughly four characters per token", () => {
    assert.equal(roughTokens(""), 0);
    assert.equal(roughTokens("abcd"), 1);
    assert.equal(roughTokens("abcde"), 2);
  });

  it("reads the last token count of a session log and skips broken lines", () => {
    const root = home();
    const totals = readRolloutTotals(join(root, "sessions", "2026", "11", "30", "rollout-2026-11-30T10-00-00-parent-1.jsonl"));
    assert.deepEqual(totals, { input: 1000, cachedInput: 800, output: 40, reasoning: 7, threads: 1 });
  });

  it("reads only the end of a very large log", () => {
    const dir = mkdtempSync(join(tmpdir(), "gbp-big-"));
    const file = join(dir, "rollout-big.jsonl");
    const filler = JSON.stringify({ type: "response_item", payload: { text: "x".repeat(2000) } });
    writeFileSync(file, [tokenLine(1, 0, 1), ...Array(1500).fill(filler), tokenLine(77, 7, 3)].join("\n") + "\n");
    assert.deepEqual(readRolloutTotals(file, 64 * 1024), { input: 77, cachedInput: 7, output: 3, reasoning: 0, threads: 1 });
  });

  it("finds the thread's log and the logs of its sub-agents only", () => {
    const files = findRollouts(home(), "parent-1").map((f) => f.split("/").pop());
    assert.deepEqual(files, ["rollout-2026-11-30T10-00-00-parent-1.jsonl", "rollout-2026-11-30T10-01-00-child-1.jsonl"]);
  });

  it("sums the thread and its sub-agents", () => {
    assert.deepEqual(sessionTotals(home(), "parent-1"), { input: 1300, cachedInput: 900, output: 60, reasoning: 7, threads: 2 });
  });

  it("returns null when the thread has no log", () => {
    assert.equal(sessionTotals(home(), "missing"), null);
  });

  it("subtracts a mark from the current totals", () => {
    const now = { input: 1300, cachedInput: 900, output: 60, reasoning: 7, threads: 2 };
    const mark = { input: 100, cachedInput: 50, output: 5, reasoning: 0, threads: 1 };
    assert.deepEqual(diffTotals(now, mark), { input: 1200, cachedInput: 850, output: 55, reasoning: 7, threads: 2 });
  });

  it("reports only parent and verifier usage after this run's mark", (t) => {
    const root = home();
    t.after(() => rmSync(root, { recursive: true, force: true }));
    const before = runUsage(root, "--report");
    assert.equal(before.source, "unavailable");
    assert.equal(before.input, undefined);
    assert.equal(runUsage(root, "--mark").marked, true);

    const [parent, verifier] = findRollouts(root, "parent-1");
    assert.ok(parent && verifier);
    appendFileSync(parent, tokenLine(1100, 850, 50, 7) + "\n");
    appendFileSync(verifier, tokenLine(330, 110, 25) + "\n");
    const report = runUsage(root, "--report");
    assert.equal(report.source, "Codex session log");
    assert.deepEqual([report.input, report.cached, report.output, report.newWork], [130, 60, 15, 85]);
  });

  it("reports unavailable when the mark is unreadable or cannot yield a valid token split", (t) => {
    const root = home();
    t.after(() => rmSync(root, { recursive: true, force: true }));
    assert.equal(runUsage(root, "--mark").marked, true);
    const name = readdirSync(root).find((file) => file.endsWith(".json"));
    assert.ok(name);
    for (const mark of [
      "{",
      JSON.stringify({}),
      JSON.stringify({ input: 1400, cachedInput: 900, output: 60, reasoning: 7, threads: 2 }),
      JSON.stringify({ input: 1200, cachedInput: 600, output: 60, reasoning: 7, threads: 2 })
    ]) {
      writeFileSync(join(root, name), mark);
      const report = runUsage(root, "--report");
      assert.equal(report.source, "unavailable");
      assert.equal(report.input, undefined);
    }
  });
});
