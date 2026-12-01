import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

// Agensi gallery limits read on 26 November 2026: PNG or GIF, at most 6 screenshots, 10 MB each, no SVG.
const dir = "assets/goal-budget-planner";
const MB = 1024 * 1024;
const files = readdirSync(dir).sort();

describe("goal-budget-planner upload visuals", () => {
  it("holds only PNG and GIF files, each under 10 MB", () => {
    assert.ok(files.length > 0);
    for (const name of files) {
      assert.match(name, /\.(png|gif)$/, `${name} is not PNG or GIF`);
      assert.ok(statSync(join(dir, name)).size < 10 * MB, `${name} is 10 MB or more`);
    }
  });

  it("has exactly six numbered gallery stills at 1280 x 720, each with an animated twin, and a square logo", async () => {
    const stills = files.filter((name) => /^0\d-.+\.png$/.test(name));
    assert.deepEqual(stills.map((name) => name.slice(0, 2)), ["01", "02", "03", "04", "05", "06"]);
    for (const name of stills) {
      const meta = await sharp(join(dir, name)).metadata();
      assert.deepEqual([meta.width, meta.height, meta.format], [1280, 720, "png"], name);
      assert.ok(files.includes(name.replace(/\.png$/, ".gif")), `${name} has no GIF`);
    }
    const logo = await sharp(join(dir, "logo-512.png")).metadata();
    assert.deepEqual([logo.width, logo.height], [512, 512]);
  });

  it("has GIFs that really move, loop forever and run under 10 seconds", async () => {
    for (const name of files.filter((item) => item.endsWith(".gif"))) {
      const file = join(dir, name);
      const meta = await sharp(file, { animated: true }).metadata();
      const pages = meta.pages ?? 1;
      assert.ok(pages > 1, `${name} is not animated`);
      assert.equal(meta.loop, 0, `${name} does not loop forever`);
      assert.ok((meta.delay ?? []).reduce((a, b) => a + b, 0) < 10_000, `${name} is 10 s or longer`);
      assert.deepEqual([meta.width, meta.pageHeight], [1280, 720], name);
      const first = await sharp(file, { page: 0 }).raw().toBuffer();
      const middle = await sharp(file, { page: Math.floor(pages / 2) }).raw().toBuffer();
      assert.ok(!first.equals(middle), `${name}: first and middle frames are identical`);
    }
  });
});
