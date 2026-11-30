import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { budgetFor, detectModel, formatUsd, priceTotal, priceUsage, type PriceTable } from "../src/goal-budget-planner/cost.js";

const table: PriceTable = {
  date: "2026-01-01",
  source: "test",
  unit: "USD per 1M tokens",
  models: { "test-model": { input: 2, cached_input: 0.2, output: 10 } }
};

describe("goal-budget-planner cost", () => {
  it("prices a split with cached input at the cached rate", () => {
    const price = priceUsage(table, "test-model", { input: 1_000_000, cachedInput: 900_000, output: 100_000 });
    // 100k uncached at $2, 900k cached at $0.20, 100k output at $10
    assert.equal(price.usd, 0.2 + 0.18 + 1);
    assert.equal(price.approximate, false);
    assert.equal(price.tableDate, "2026-01-01");
  });

  it("prices a bare total at a blended rate and says it is approximate", () => {
    const price = priceTotal(table, "test-model", 1_000_000);
    assert.equal(price.usd, 0.75 * 2 + 0.25 * 10);
    assert.equal(price.approximate, true);
  });

  it("returns no dollars for a model that is not in the table", () => {
    const price = priceUsage(table, "mystery", { input: 10, cachedInput: 0, output: 10 });
    assert.equal(price.usd, null);
    assert.match(price.reason ?? "", /not in the price table/);
  });

  it("rejects cached input larger than input", () => {
    assert.throws(() => priceUsage(table, "test-model", { input: 5, cachedInput: 6, output: 0 }), /cached/);
  });

  it("formats dollars for people", () => {
    assert.equal(formatUsd(0.214), "about $0.21");
    assert.equal(formatUsd(0.004), "under $0.01");
    assert.equal(formatUsd(12.5), "about $12.50");
    assert.equal(formatUsd(null), "price unknown");
  });

  it("finds the model id in the session log, then in config.toml, and never guesses", () => {
    const home = mkdtempSync(join(tmpdir(), "gbp-model-"));
    const day = join(home, "sessions", "2026", "11", "30");
    mkdirSync(day, { recursive: true });
    writeFileSync(join(day, "rollout-2026-11-30T10-00-00-thread-7.jsonl"),
      ['{"type":"turn_context","payload":{"model":"old-model"}}', '{"type":"turn_context","payload":{"model":"new-model"}}'].join("\n"));
    assert.equal(detectModel(home, "thread-7"), "new-model");
    assert.equal(detectModel(home, "no-such-thread"), null);
    writeFileSync(join(home, "config.toml"), '# c\nmodel = "from-config"\nmodel_reasoning_effort = "low"\n');
    assert.equal(detectModel(home, "no-such-thread"), "from-config");
    assert.equal(detectModel(home, undefined), "from-config");
  });

  it("doubles the estimate for the budget by default and rounds up to a thousand", () => {
    assert.equal(budgetFor(42_000), 84_000);
    assert.equal(budgetFor(41_300), 83_000);
    assert.equal(budgetFor(10_000, 3), 30_000);
    assert.throws(() => budgetFor(0), /estimate/);
  });
});
