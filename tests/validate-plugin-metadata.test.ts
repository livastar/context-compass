import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

interface MarketplaceEntry { name: string; source: { path: string }; policy: { installation: string } }

const marketplace = JSON.parse(readFileSync(".agents/plugins/marketplace.json", "utf8")) as { name: string; plugins: MarketplaceEntry[] };

function entry(name: string): MarketplaceEntry {
  const found = marketplace.plugins.find((plugin) => plugin.name === name);
  assert.ok(found, `marketplace has no entry for ${name}`);
  return found;
}

function manifest(name: string) {
  return JSON.parse(readFileSync(`plugins/${name}/.codex-plugin/plugin.json`, "utf8"));
}

describe("plugin metadata", () => {
  it("has marketplace and plugin metadata ready for local install", () => {
    const plugin = manifest("context-compass");

    assert.equal(marketplace.name, "livastar-context-tools");
    assert.equal(marketplace.plugins[0]?.name, "context-compass");
    assert.equal(entry("context-compass").source.path, "./plugins/context-compass");
    assert.equal(entry("context-compass").policy.installation, "AVAILABLE");
    assert.equal(plugin.name, "context-compass");
    assert.equal(plugin.version, "0.1.0");
    assert.equal(plugin.license, "MIT");
    assert.equal(plugin.interface.displayName, "Context Compass");
    assert.equal(existsSync("plugins/context-compass/scripts/context-compass.mjs"), true);
    assert.ok(!JSON.stringify(plugin).includes("[TODO"));
  });

  it("lists the goal-budget-planner plugin with a self-contained skill and no hooks", () => {
    const plugin = manifest("goal-budget-planner");
    const root = "plugins/goal-budget-planner";
    const skill = join(root, "skills", "goal-budget-planner");

    assert.equal(entry("goal-budget-planner").source.path, "./plugins/goal-budget-planner");
    assert.equal(entry("goal-budget-planner").policy.installation, "AVAILABLE");
    assert.equal(plugin.name, "goal-budget-planner");
    assert.equal(plugin.license, "MIT");
    assert.equal(plugin.interface.displayName, "Goal Budget Planner");
    assert.match(plugin.description, /^Beta\./);
    assert.equal(plugin.hooks, undefined);
    assert.equal(existsSync(join(root, "hooks")), false);
    assert.equal(existsSync(join(root, plugin.interface.logo)), true);
    assert.equal(existsSync(join(root, plugin.interface.composerIcon)), true);
    assert.equal(existsSync(join(root, plugin.extensions["com.openai"].onboardingSkill)), true);
    assert.ok(!JSON.stringify(plugin).includes("[TODO"));

    const text = readFileSync(join(skill, "SKILL.md"), "utf8");
    assert.match(text, /^---\nname: goal-budget-planner\ndescription: .+\n---\n/);
    for (const link of text.matchAll(/\]\((references\/[^)]+)\)/g)) {
      assert.equal(existsSync(join(skill, link[1] ?? "")), true, `missing ${link[1]}`);
    }
    for (const script of text.matchAll(/scripts\/([a-z]+\.mjs)/g)) {
      assert.equal(existsSync(join(skill, "scripts", script[1] ?? "")), true, `missing script ${script[1]}`);
    }
    const prices = JSON.parse(readFileSync(join(skill, "references", "prices.json"), "utf8"));
    assert.match(prices.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(prices.source, /^https:\/\//);
  });
});
