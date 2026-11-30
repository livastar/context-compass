import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildZip, collectEntries } from "../src/goal-budget-planner/agensi-package.js";

const NETWORK = [/\bfetch\s*\(/, /node:(http|https|http2|net|tls|dgram|dns)\b/, /["'](http|https|net|tls|dgram)["']/, /XMLHttpRequest/, /WebSocket/, /child_process/];

describe("goal-budget-planner Agensi package", () => {
  const entries = collectEntries();

  it("has one top-level folder and exactly one SKILL.md", () => {
    assert.ok(entries.every((entry) => entry.name.startsWith("goal-budget-planner/")));
    assert.equal(entries.filter((entry) => /SKILL\.md$/i.test(entry.name)).length, 1);
    const names = entries.map((entry) => entry.name);
    for (const needed of ["SKILL.md", "LICENSE", "references/prices.json", "references/verifier-brief.md", "scripts/cost.mjs", "scripts/usage.mjs", "scripts/settings.mjs"]) {
      assert.ok(names.includes(`goal-budget-planner/${needed}`), `missing ${needed}`);
    }
  });

  it("contains no network or process-spawning code", () => {
    for (const entry of entries.filter((item) => item.name.endsWith(".mjs"))) {
      const source = entry.data.toString("utf8");
      for (const pattern of NETWORK) assert.doesNotMatch(source, pattern, `${entry.name} matches ${pattern}`);
    }
  });

  it("builds the same archive twice, and the extracted cost script runs with plain Node", () => {
    const zip = buildZip(entries);
    assert.ok(zip.equals(buildZip(collectEntries())));
    const dir = mkdtempSync(join(tmpdir(), "gbp-zip-"));
    const file = join(dir, "skill.zip");
    writeFileSync(file, zip);
    const unzip = spawnSync("unzip", ["-q", file, "-d", dir]);
    assert.equal(unzip.status, 0, String(unzip.stderr));
    assert.deepEqual(readdirSync(dir).sort(), ["goal-budget-planner", "skill.zip"]);
    const skill = join(dir, "goal-budget-planner");
    assert.deepEqual(readFileSync(join(skill, "SKILL.md")), readFileSync("plugins/goal-budget-planner/skills/goal-budget-planner/SKILL.md"));
    const run = spawnSync(process.execPath, [join(skill, "scripts", "cost.mjs"), "--model", "gpt-5", "--estimate", "42000"], { encoding: "utf8" });
    assert.equal(run.status, 0, run.stderr);
    assert.equal(JSON.parse(run.stdout).budgetTokens, 84000);
  });
});
