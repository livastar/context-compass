import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DEFAULTS, parseAssignments, readSettings, settingsPath, writeSettings } from "../src/goal-budget-planner/settings.js";

describe("goal-budget-planner settings", () => {
  it("keeps the file in the user's config folder, never in the repo", () => {
    assert.equal(settingsPath({ XDG_CONFIG_HOME: "/x/cfg", HOME: "/home/u" }), "/x/cfg/goal-budget-planner/settings.json");
    assert.equal(settingsPath({ HOME: "/home/u" }), "/home/u/.config/goal-budget-planner/settings.json");
  });

  it("returns defaults when there is no file", () => {
    const result = readSettings(join(mkdtempSync(join(tmpdir(), "gbp-set-")), "none.json"));
    assert.equal(result.source, "defaults");
    assert.deepEqual(result.settings, DEFAULTS);
    assert.equal(DEFAULTS.setupDone, false);
    assert.equal(DEFAULTS.alwaysOn, false);
    assert.equal(DEFAULTS.thresholdTokens, 5000);
    assert.equal(DEFAULTS.budgetMultiplier, 2);
  });

  it("returns defaults and names the problem when the file is broken", () => {
    const file = join(mkdtempSync(join(tmpdir(), "gbp-set-")), "settings.json");
    writeFileSync(file, "{nope");
    const result = readSettings(file);
    assert.equal(result.source, "defaults");
    assert.match(result.problem ?? "", /could not be read/);
  });

  it("writes a patch, creates the folder and keeps other values", () => {
    const file = join(mkdtempSync(join(tmpdir(), "gbp-set-")), "deep", "settings.json");
    const first = writeSettings(file, { setupDone: true, thresholdTokens: 8000 });
    assert.equal(first.ok, true);
    const second = writeSettings(file, { alwaysOn: true });
    assert.equal(second.ok, true);
    assert.deepEqual(JSON.parse(readFileSync(file, "utf8")), { ...DEFAULTS, setupDone: true, thresholdTokens: 8000, alwaysOn: true });
    assert.equal(readSettings(file).source, "file");
  });

  it("reports a failed write instead of throwing", () => {
    const result = writeSettings("/dev/null/nope/settings.json", { alwaysOn: true });
    assert.equal(result.ok, false);
    assert.match(result.problem ?? "", /could not be written/);
    assert.equal(result.settings.alwaysOn, true);
  });

  it("parses key=value pairs and rejects bad ones", () => {
    assert.deepEqual(parseAssignments(["alwaysOn=true", "thresholdTokens=12000", "budgetMultiplier=2.5"]), { alwaysOn: true, thresholdTokens: 12000, budgetMultiplier: 2.5 });
    assert.throws(() => parseAssignments(["colour=blue"]), /Unknown setting/);
    assert.throws(() => parseAssignments(["thresholdTokens=-1"]), /thresholdTokens/);
    assert.throws(() => parseAssignments(["budgetMultiplier=0.5"]), /budgetMultiplier/);
    assert.throws(() => parseAssignments(["alwaysOn=maybe"]), /alwaysOn/);
  });
});
