// Builds the six Goal Budget Planner explainers as animated SVG from spec.json.
// Run: npm run build:goal-budget-planner-visuals
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "docs", "goal-budget-planner", "visuals");
const spec = JSON.parse(readFileSync(join(dir, "spec.json"), "utf8"));

// Same palette as the other skill cards (scripts/build-skill-visuals.mjs).
const C = {
  navy: "#0f172a", panel: "#1e293b", line: "#334155", slate: "#64748b", mute: "#94a3b8",
  soft: "#cbd5e1", light: "#f8fafc", green: "#22c55e", mint: "#86efac", deep: "#14532d",
  amber: "#fbbf24", brown: "#451a03", cream: "#fde68a", pale: "#bbf7d0", border: "#e2e8f0"
};
const FONT = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const REDUCED = "@media (prefers-reduced-motion: reduce){*{animation:none !important;opacity:1 !important}}";
const W = 1280;
const H = 720;
const LOOP = 8;

const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function wrap(value, width, size) {
  const max = Math.max(6, Math.floor(width / (size * 0.54)));
  const lines = [];
  let current = "";
  for (const word of String(value).split(" ")) {
    const next = current ? current + " " + word : word;
    if (next.length > max && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function text(lines, x, y, size, fill, o = {}) {
  const list = Array.isArray(lines) ? lines : [lines];
  const gap = Math.round(size * 1.36);
  let out = '<text x="' + x + '" y="' + y + '" font-size="' + size + '" fill="' + fill + '"';
  if (o.weight) out += ' font-weight="' + o.weight + '"';
  if (o.anchor) out += ' text-anchor="' + o.anchor + '"';
  if (o.spacing) out += ' letter-spacing="' + o.spacing + '"';
  if (o.mono) out += ' font-family="' + MONO + '" xml:space="preserve"';
  if (o.cls) out += ' class="' + o.cls + '"';
  out += ">";
  list.forEach((line, i) => {
    out += '<tspan x="' + x + '" dy="' + (i === 0 ? 0 : gap) + '">' + esc(line) + "</tspan>";
  });
  return out + "</text>";
}

function box(x, y, w, h, rx, fill, stroke, extra = "") {
  return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '" fill="' + fill + '"' +
    (stroke ? ' stroke="' + stroke + '" stroke-width="1.5"' : "") + extra + "/>";
}

// A class that fades in at "at" percent of the loop and stays until the loop restarts.
function reveal(name, at) {
  return "." + name + "{animation:" + name + " " + LOOP + "s linear infinite}@keyframes " + name +
    "{0%," + at.toFixed(1) + "%{opacity:0}" + (at + 3).toFixed(1) + "%,97%{opacity:1}100%{opacity:0}}";
}

// A class that is lit only during its own slot of the loop.
function pulse(name, from, to) {
  return "." + name + "{opacity:0;animation:" + name + " " + LOOP + "s linear infinite}@keyframes " + name +
    "{0%," + from.toFixed(1) + "%{opacity:0}" + (from + 2).toFixed(1) + "%," + to.toFixed(1) + "%{opacity:1}" + (to + 3).toFixed(1) + "%,100%{opacity:0}}";
}

function tone(kind) {
  if (kind === "ok") return { fill: C.deep, stroke: C.green, ink: C.pale };
  if (kind === "stop") return { fill: C.brown, stroke: C.amber, ink: C.cream };
  return { fill: C.panel, stroke: C.slate, ink: C.soft };
}

function frame(title, sub, desc, css, body, caption) {
  let out = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + " " + H + '" width="' + W + '" height="' + H +
    '" role="img" aria-labelledby="t d" font-family="' + FONT + '">\n<title id="t">Goal Budget Planner: ' + esc(title) +
    '</title>\n<desc id="d">' + esc(desc) + "</desc>\n<style>" + css + REDUCED + "</style>\n";
  out += box(0, 0, W, H, 0, C.navy) + "\n";
  out += text("GOAL BUDGET PLANNER  ·  BETA", 64, 62, 13, C.mint, { weight: 700, spacing: 1.5 }) + "\n";
  out += text(title, 64, 106, 33, C.light, { weight: 700 }) + "\n";
  out += text(sub, 64, 138, 17, C.soft) + "\n";
  out += body;
  if (caption) out += text(caption, 64, 668, 13.5, C.cream) + "\n";
  out += text(spec.footer, 64, 694, 12.5, C.mute) + "\n";
  return out + "</svg>\n";
}

function hero() {
  const s = spec.hero;
  let css = "";
  let body = "";
  s.panels.forEach((panel, i) => {
    const x = 64 + i * 396;
    css += pulse("p" + i, 4 + i * 14, 16 + i * 14);
    body += box(x, 178, 360, 250, 16, C.panel, C.line);
    body += '<circle cx="' + (x + 38) + '" cy="218" r="18" fill="' + C.green + '"/>' + text(String(i + 1), x + 38, 224, 17, C.navy, { weight: 800, anchor: "middle" });
    body += text(panel[0], x + 68, 225, 22, C.light, { weight: 700 });
    panel[1].forEach((line, j) => {
      const y = 276 + j * 46;
      body += '<circle cx="' + (x + 30) + '" cy="' + (y - 5) + '" r="4" fill="' + C.mint + '"/>' + text(line, x + 46, y, 15.5, C.soft);
    });
    body += box(x, 178, 360, 250, 16, "none", C.mint, ' class="p' + i + '" style="stroke-width:3"') + "\n";
  });
  css += ".fill{transform-origin:64px 0;animation:fill " + LOOP + "s linear infinite}@keyframes fill{0%,46%{transform:scaleX(0)}78%,97%{transform:scaleX(1)}100%{transform:scaleX(0)}}";
  css += reveal("stop", 78);
  body += text("BUDGET", 64, 480, 12, C.mute, { weight: 700, spacing: 1.5 }) + text("APPROVED MAXIMUM", 1216, 480, 12, C.mute, { weight: 700, spacing: 1.5, anchor: "end" });
  body += box(64, 492, 1152, 22, 11, C.line);
  body += box(64, 492, 640, 22, 11, C.amber, null, ' class="fill"');
  body += '<g class="stop"><path d="M704 484v38" stroke="' + C.green + '" stroke-width="3"/>' +
    box(704, 532, 420, 34, 17, C.deep, C.green) + text(s.bar, 914, 554, 14, C.pale, { weight: 700, anchor: "middle" }) + "</g>\n";
  let cx = 64;
  s.chips.forEach((chip) => {
    const cw = Math.round(chip.length * 8.1 + 34);
    body += box(cx, 596, cw, 34, 17, C.panel, C.slate) + text(chip, cx + cw / 2, 618, 14, C.soft, { weight: 600, anchor: "middle" });
    cx += cw + 12;
  });
  return frame(s.title, s.sub, s.panels.map((p) => p[0] + ": " + p[1].join(", ")).join(". ") + ". " + s.bar + ".", css, body + "\n");
}

function install() {
  const s = spec.install;
  let css = "";
  let body = "";
  s.steps.forEach((step, i) => {
    const y = 172 + i * 104;
    css += reveal("s" + i, 3 + i * 12);
    body += '<g class="s' + i + '">' + box(64, y, 700, 88, 14, C.panel, C.line);
    body += '<circle cx="104" cy="' + (y + 44) + '" r="18" fill="' + C.green + '"/>' + text(String(i + 1), 104, y + 50, 17, C.navy, { weight: 800, anchor: "middle" });
    body += text(step[0], 140, y + 36, 18, C.light, { weight: 700 });
    body += text(step[1], 140, y + 64, step[2] ? 14.5 : 15, step[2] ? C.mint : C.soft, { mono: step[2] }) + "</g>\n";
  });
  css += reveal("q", 40);
  body += '<g class="q">' + box(796, 172, 420, 296, 14, C.panel, C.line) + text("SETUP, ONCE", 820, 204, 12, C.mute, { weight: 700, spacing: 1.5 });
  s.questions.forEach((q, i) => {
    const y = 236 + i * 92;
    body += text((i + 1) + ". " + q[0], 820, y, 16, C.light, { weight: 700 });
    body += box(820, y + 14, 372, 36, 10, C.navy, C.slate) + text(q[1], 836, y + 37, 14, C.soft);
  });
  body += text(s.pause, 820, 444, 13.5, C.cream) + "</g>\n";
  css += reveal("pr", 58) + reveal("a0", 70) + reveal("a1", 80);
  body += '<g class="pr">' + text(s.promptLabel, 64, 510, 12, C.mute, { weight: 700, spacing: 1.5 });
  body += box(64, 522, 700, 112, 14, C.deep, C.green) + text(wrap(s.prompt, 660, 16), 86, 556, 16, C.light) + "</g>\n";
  s.after.forEach((line, i) => {
    const t = tone(i === 0 ? "plain" : "ok");
    body += '<g class="a' + i + '">' + box(796, 522 + i * 60, 420, 52, 12, t.fill, t.stroke) + text(wrap(line, 390, 14), 814, 544 + i * 60 + (wrap(line, 390, 14).length > 1 ? 0 : 9), 14, t.ink, { weight: 600 }) + "</g>\n";
  });
  return frame(s.title, s.sub, s.steps.map((p) => p[0] + ": " + p[1]).join(". ") + ". Setup questions: " + s.questions.map((q) => q[0]).join(" ") + " First prompt: " + s.prompt, css, body);
}

function approval() {
  const s = spec.approval;
  let css = "";
  let body = box(64, 166, 772, 478, 16, "#0b1120", C.line) + "\n";
  s.card.forEach((line, i) => {
    if (!line[0]) return;
    css += reveal("c" + i, 2 + i * 4.6);
    const fill = line[1] === "head" ? C.mint : line[1] === "dim" ? C.mute : line[1] === "num" ? C.cream : line[1] === "ok" ? C.pale : C.light;
    body += text(line[0], 88, 204 + i * 29, 15.5, fill, { mono: true, weight: line[1] === "head" || line[1] === "ok" ? 700 : undefined, cls: "c" + i }) + "\n";
  });
  s.notes.forEach((note, i) => {
    const y = 166 + i * 148;
    css += reveal("n" + i, 20 + i * 22);
    body += '<g class="n' + i + '">' + box(868, y, 348, 130, 14, C.panel, C.line) + text(note[0], 890, y + 38, 18, C.light, { weight: 700 }) +
      text(wrap(note[1], 304, 14.5), 890, y + 68, 14.5, C.soft) + "</g>\n";
  });
  css += reveal("cap", 70);
  body += box(868, 610, 348, 34, 17, C.brown, C.amber, ' class="cap"') + text("Example from one real run", 1042, 632, 13.5, C.cream, { weight: 700, anchor: "middle", cls: "cap" }) + "\n";
  return frame(s.title, s.sub, "Approval card. " + s.card.map((l) => l[0]).filter(Boolean).join(" | ") + ". " + s.caption, css, body, s.caption);
}

function run() {
  const s = spec.run;
  let css = "";
  let body = "";
  s.rows.forEach((row, i) => {
    const y = 170 + i * 92;
    const t = tone(row[3]);
    css += reveal("r" + i, 4 + i * 15);
    body += '<g class="r' + i + '">' + box(64, y, 772, 78, 14, t.fill, t.stroke);
    body += text(row[0].toUpperCase(), 88, y + 30, 12, t.ink, { weight: 700, spacing: 1.2 });
    body += text(row[1], 250, y + 32, 18, C.light, { weight: 700 });
    body += text(row[2], 250, y + 58, 14.5, t.ink) + "</g>\n";
    if (i < s.rows.length - 1) body += '<path class="r' + (i + 1) + '" d="M110 ' + (y + 78) + 'v14" stroke="' + C.slate + '" stroke-width="2"/>';
  });
  body += box(868, 170, 348, 446, 14, C.panel, C.line) + text(s.meter.label, 890, 202, 12, C.mute, { weight: 700, spacing: 1.5 });
  const top = 232;
  const height = 300;
  body += box(900, top, 56, height, 12, C.navy, C.slate);
  let frames = "0%{transform:scaleY(0)}";
  let prev = 0;
  s.rows.forEach((row, i) => {
    const at = 4 + i * 15;
    frames += at.toFixed(1) + "%{transform:scaleY(" + (prev / 100).toFixed(2) + ")}" + (at + 6).toFixed(1) + "%{transform:scaleY(" + (row[4] / 100).toFixed(2) + ")}";
    prev = row[4];
  });
  frames += "97%{transform:scaleY(" + (prev / 100).toFixed(2) + ")}100%{transform:scaleY(0)}";
  css += ".m{transform-origin:0 " + (top + height) + "px;animation:m " + LOOP + "s linear infinite}@keyframes m{" + frames + "}";
  body += box(900, top, 56, height, 12, C.amber, null, ' class="m"');
  body += '<path d="M892 ' + top + 'h72" stroke="' + C.light + '" stroke-width="2"/>' + text(s.meter.budget, 978, top + 6, 15, C.light, { weight: 700 });
  css += reveal("sp", 72);
  const mark = top + height * (1 - prev / 100);
  body += '<g class="sp"><path d="M892 ' + mark + 'h72" stroke="' + C.green + '" stroke-width="2"/>' + text(s.meter.spent, 978, mark + 6, 15, C.pale, { weight: 700 }) +
    text("Budget left", 978, mark - 28, 13.5, C.mute) + "</g>";
  body += text(s.meter.rule, 890, 582, 14.5, C.soft) + "\n";
  return frame(s.title, s.sub, s.rows.map((r) => r[0] + ": " + r[1] + ". " + r[2]).join(" ") + " " + s.caption, css, body, s.caption);
}

function result() {
  const s = spec.result;
  let css = "";
  let body = box(64, 166, 1152, 478, 16, C.light, C.border) + text(s.head, 92, 206, 15, "#15803d", { weight: 700, mono: true }) + "\n";
  s.rows.forEach((row, i) => {
    const y = 226 + i * 56;
    css += reveal("k" + i, 4 + i * 12);
    body += '<g class="k' + i + '">' + box(92, y, 1096, 46, 10, i % 2 ? "#ffffff" : "#f1f5f9", C.border);
    body += '<circle cx="118" cy="' + (y + 23) + '" r="11" fill="' + C.green + '"/><path d="M112 ' + (y + 23) + "l4 5 8-10" + '" fill="none" stroke="' + C.navy + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>';
    body += text(row[0], 142, y + 29, 15.5, C.navy, { weight: 700 }) + text(row[1], 1172, y + 29, 14, C.slate, { anchor: "end", mono: true }) + "</g>\n";
  });
  const max = Math.max(...s.bars.map((b) => b[1]));
  s.bars.forEach((bar, i) => {
    const y = 414 + i * 46;
    const w = Math.round((bar[1] / max) * 780);
    const fill = bar[0] === "Spent" ? C.green : bar[0] === "Budget" ? C.soft : C.amber;
    css += ".b" + i + "{transform-origin:232px 0;animation:b" + i + " " + LOOP + "s linear infinite}@keyframes b" + i + "{0%," + (42 + i * 10) + "%{transform:scaleX(0)}" + (52 + i * 10) + "%,97%{transform:scaleX(1)}100%{transform:scaleX(0)}}";
    css += reveal("bl" + i, 50 + i * 10);
    body += text(bar[0], 92, y + 22, 15.5, C.navy, { weight: 700 }) + box(232, y, 780, 30, 8, "#e2e8f0") + box(232, y, w, 30, 8, fill, null, ' class="b' + i + '"');
    body += text(bar[2] + " tokens", 1188, y + 22, 15.5, C.navy, { weight: 700, anchor: "end", cls: "bl" + i }) + "\n";
  });
  css += reveal("f", 82);
  let cx = 92;
  body += '<g class="f">';
  s.facts.forEach((fact) => {
    const cw = Math.round(fact.length * 7.9 + 32);
    body += box(cx, 578, cw, 34, 17, "#dcfce7", "#16a34a") + text(fact, cx + cw / 2, 600, 14, "#14532d", { weight: 700, anchor: "middle" });
    cx += cw + 12;
  });
  body += "</g>\n";
  return frame(s.title, s.sub, s.rows.map((r) => r[0] + " (" + r[1] + ")").join(". ") + ". " + s.bars.map((b) => b[0] + " " + b[2] + " tokens").join(", ") + ". " + s.facts.join(", ") + ". " + s.caption, css, body, s.caption);
}

function flow() {
  const s = spec.flow;
  const n = s.steps.length;
  const gap = 16;
  const w = (1152 - gap * (n - 1)) / n;
  let css = "";
  let body = "";
  s.steps.forEach((step, i) => {
    const x = 64 + i * (w + gap);
    css += pulse("h" + i, 3 + i * 12.5, 13 + i * 12.5);
    body += box(x, 176, w, 150, 12, C.panel, C.line);
    body += '<circle cx="' + (x + 24) + '" cy="202" r="13" fill="' + C.green + '"/>' + text(String(i + 1), x + 24, 207, 13.5, C.navy, { weight: 800, anchor: "middle" });
    body += text(wrap(step[0], w - 56, 15), x + 46, 207, 15, C.light, { weight: 700 });
    body += text(wrap(step[1], w - 26, 13), x + 14, 246, 13, C.soft);
    body += box(x, 176, w, 150, 12, "none", C.mint, ' class="h' + i + '" style="stroke-width:3"') + "\n";
    if (i < n - 1) body += '<path d="M' + (x + w + 3) + " 251h" + (gap - 6) + '" fill="none" stroke="' + C.slate + '" stroke-width="2"/>';
    if (step[2]) {
      const t = tone(step[2][1]);
      body += '<path d="M' + (x + w / 2) + ' 326v22" fill="none" stroke="' + t.stroke + '" stroke-width="2"/>';
      body += box(x, 348, w, 74, 10, t.fill, t.stroke) + text(wrap(step[2][0], w - 22, 12.5), x + 11, 372, 12.5, t.ink, { weight: 600 }) + "\n";
    }
  });
  body += text("Amber: it stops or changes course. Green: what you can rely on.", 64, 462, 13.5, C.mute) + "\n";
  body += text(s.limitsLabel, 64, 520, 12, C.cream, { weight: 700, spacing: 1.5 });
  s.limits.forEach((limit, i) => {
    const x = 64 + (i % 2) * 584;
    const y = 536 + Math.floor(i / 2) * 48;
    body += box(x, y, 568, 38, 10, C.brown, C.amber) + text(limit, x + 18, y + 25, 14.5, C.cream, { weight: 600 }) + "\n";
  });
  return frame(s.title, s.sub, s.steps.map((p, i) => (i + 1) + ". " + p[0] + ": " + p[1] + (p[2] ? " (" + p[2][0] + ")" : "")).join(" ") + " It does not: " + s.limits.join("; ") + ".", css, body);
}

const files = { "01-hero": hero(), "02-install": install(), "03-approval": approval(), "04-run": run(), "05-result": result(), "06-flow": flow() };
for (const [name, svg] of Object.entries(files)) writeFileSync(join(dir, name + ".svg"), svg);
console.log("Built " + Object.keys(files).length + " Goal Budget Planner explainers in docs/goal-budget-planner/visuals");
