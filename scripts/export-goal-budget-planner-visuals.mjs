// Exports the Goal Budget Planner explainers to upload-ready PNG and GIF.
// Run: npm run export:goal-budget-planner-visuals
// Same method as export-visuals.mjs: Chrome pauses every CSS animation and sets an exact time per frame.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { durationsOf, fit, frameAt, loopSeconds, pagehtml, viewBoxOf } from "./lib/svg-frames.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = join(root, "docs", "goal-budget-planner", "visuals");
const outDir = join(root, "assets", "goal-budget-planner");
const W = 1280;
const H = 720;
const FPS = 8;
const STILL_AT = 0.94; // everything is visible just before the loop restarts
const BG = "#0f172a";

mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, reducedMotion: "no-preference" });
const page = await context.newPage();
const written = [];

try {
  for (const file of readdirSync(srcDir).filter((name) => name.endsWith(".svg")).sort()) {
    const name = file.replace(/\.svg$/, "");
    const svg = readFileSync(join(srcDir, file), "utf8");
    const [vw, vh] = viewBoxOf(svg);
    await page.setContent(pagehtml(svg, { bg: BG, ...fit(vw, vh, W, H) }));
    const loop = loopSeconds(durationsOf(svg));
    const count = Math.round(loop * FPS);
    const frames = [];
    for (let i = 0; i < count; i += 1) frames.push(await frameAt(page, (i / FPS) * 1000));
    writeFileSync(join(outDir, name + ".png"), await frameAt(page, loop * STILL_AT * 1000));
    const delay = Array(count).fill(Math.round(1000 / FPS));
    writeFileSync(join(outDir, name + ".gif"), await sharp(frames, { join: { animated: true } }).gif({ loop: 0, delay, effort: 10, colours: 128, dither: 0.5 }).toBuffer());
    written.push(name + ".png", name + ".gif");
  }
  const logo = readFileSync(join(root, "plugins", "goal-budget-planner", "assets", "goal-budget-planner.svg"), "utf8");
  await page.setViewportSize({ width: 512, height: 512 });
  await page.setContent(pagehtml(logo, { bg: "#f8fafc", w: 440, h: 440 }));
  writeFileSync(join(outDir, "logo-512.png"), await page.screenshot({ type: "png" }));
  written.push("logo-512.png");
} finally {
  await browser.close();
}
console.log("Wrote " + written.length + " files to assets/goal-budget-planner");
