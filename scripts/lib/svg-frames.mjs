// Shared helpers for turning animated SVG into exact frames with headless Chrome.
// Used by export-visuals.mjs and export-goal-budget-planner-visuals.mjs.

export function pagehtml(svg, fit) {
  // Inline the SVG so CSS animations are reachable through document.getAnimations().
  const markup = svg.replace(/<svg([^>]*)>/, (_m, attrs) => `<svg${attrs.replace(/\s(width|height)="[^"]*"/g, "")}>`);
  return `<!doctype html><meta charset="utf-8"><style>
html,body{margin:0;width:100%;height:100%;background:${fit.bg};overflow:hidden}
body{display:flex;align-items:center;justify-content:center}
svg{width:${fit.w}px;height:${fit.h}px;display:block}
</style>${markup}`;
}

export function loopSeconds(durations) {
  // The longest declared animation sets the loop; the others repeat inside it.
  return Math.max(...durations);
}

export async function frameAt(page, ms) {
  await page.evaluate((t) => {
    for (const a of globalThis.document.getAnimations()) {
      a.pause();
      a.currentTime = t;
    }
  }, ms);
  return page.screenshot({ type: "png" });
}

export function fit(vbW, vbH, boxW, boxH) {
  const k = Math.min(boxW / vbW, boxH / vbH);
  return { w: Math.round(vbW * k * 100) / 100, h: Math.round(vbH * k * 100) / 100 };
}

export function viewBoxOf(svg) {
  const m = svg.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
  if (!m) throw new Error("SVG has no viewBox");
  return [Number(m[1]), Number(m[2])];
}

export function durationsOf(svg) {
  return [...svg.matchAll(/animation:[a-z0-9-]+ ([0-9.]+)s/g)].map((m) => Number(m[1]));
}
