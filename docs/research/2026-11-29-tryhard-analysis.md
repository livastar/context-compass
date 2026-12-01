# Tryhard analysis and groundwork for an improved Codex skill

Date: 29 November 2026. Status: research only. No plan, no skill code, no changes to existing files.

Source request (Stan): analyse [AbhishekBarali/tryhard](https://github.com/AbhishekBarali/tryhard), then plan an improved skill of the same kind for Codex in this repo, with a setup question (every complex task, plan mode, goal), a usage counter reported to livastar.observer, strong explanation and visuals.

Labels used below:

- **Verified**: read today in the named file, official doc page, or local command output.
- **Unverified**: inferred, from a secondary source, or not found. Do not build on these without a check.

---

## 1. What tryhard is

Verified from the repo at commit `24f6027` (v0.3.0, pushed 19 November 2026, created 18 November 2026, 30 stars, 2 forks, MIT).

A Codex plugin aimed at GPT-6.2 Astra and Sol. Its claim: the model can do the work but stops early, so the plugin makes it define "done", build everything, get checked by a fresh reviewer, and fix what the reviewer finds.

Contents:

| Part | What it is |
| --- | --- |
| `finish-the-job` skill | The default loop. Triggers on its own for real work. |
| `fresh-ideas` skill | Picks a non-default option when a visible creative choice is open. Triggers on its own. |
| `explain-plainly` skill | Answer first, plain words. Triggers on its own. |
| `raise-the-bar` skill | Same loop, stricter bar, up to 8 rounds, run as a Codex goal. By name only. |
| `set-a-goal` skill | Turns a measurable target into a Codex goal with a baseline, a contract and a ledger. By name only. |
| Stop hook (`tryhard_stop.py`, about 1,000 lines, stdlib Python) | Regex checks on the final message: hand-back offers, questions about the agent's own files, hard-to-read reports. Sends the model back at most once per turn. |
| `profiles/tryhard.config.toml` | Raises reasoning effort to xhigh for main agent, plan mode and subagents. |
| `agents-md/AGENTS.snippet.md` + `install.sh` | Optional always-on block (about 2.5 KB) written into `~/.codex/AGENTS.md` between markers, with backup and `--remove`. |
| `evals/` | 60 trigger prompts (20 per auto skill) and 10 scenario tasks with setup scripts and checklists. |
| `tests/` | 113 Python tests for the hook, the installer and packaging. |
| `docs/why.md` | 41 KB of rationale with sources for each design choice. |

### How the default loop works, step by step

1. **Size the task.** One-line edits, questions, explanations and reviews get no loop. A small change in an existing pattern gets a short brief and one review pass. New features, pages, games, documents and QA passes get the full loop.
2. **Write a brief before building.** The request as written, exact constraints kept exact, what an expert would include unasked, assumptions, and a review bar of 3 to 8 lines. Each bar line names how it will be checked (run it, screenshot, measurement, click-through). A private "must not be" list of lazy outcomes is folded into the bar. The brief is shared with the user in a progress update so they can steer early.
3. **Build all of it.** Nothing stubbed.
4. **Use it for real.** Run, play, render or call it through its real entry point. Keep raw evidence (screenshots, logs) in a folder. A check behind a main claim only counts after it has been seen to fail once.
5. **Fresh judge.** A new subagent with no conversation history (`fork_turns: "none"`). It gets exactly five inputs: the request, the constraints and assumptions, the bar, how to run the result plus the evidence folder, and (from round 1) the previous blockers. It never sees the worker's summary. It must use the result itself, try at least two hostile inputs, mark each bar line PASS, WEAK or FAIL with evidence, rank gaps, and end READY or NOT READY. It starts from "not ready". An unchecked line counts as failing.
6. **Findings are claims.** The worker confirms each finding above minor with its own evidence before fixing. User constraints beat the judge's advice. The bar may get stricter, never looser.
7. **Stop rules.** Stop at READY, at a round with no movement (plateau or drift), at a regression (return to best version), when the same gap survives two rounds, or after 3 rounds (8 on request). A copy of changed files is saved before each round so the best version is handed back, not the last.
8. **Plain report.** Result first, what changed, how it was checked per round, assumptions, obstacles with exact errors, what is still weak, what only the user can decide.

`raise-the-bar` runs the same loop as a Codex goal with state on disk in `.tryhard/` (brief, round log, versions, evidence). `set-a-goal` replaces the judge with numbers: baseline first, one idea per attempt, each attempt a commit, keep only what beats the best by more than noise, protect the measurement from edits, and a stall rule.

### The key component

**A written, checkable bar set before the build, judged by a reviewer that has not seen how the work was made, inside a loop with hard stop rules.**

Three parts carry the precision, in this order of weight:

1. **The bar comes first and each line has a check method.** This turns "make it good" into something that can pass or fail. Without it the judge has nothing fixed to judge against and the loop has no exit.
2. **The judge is isolated.** No chat history, no worker summary, starts from "not ready", must produce its own evidence. tryhard's `why.md` cites research that self-graded work skews positive and that a worker's success claim sways a judge who reads it. Isolation is what makes the second opinion worth its tokens.
3. **Bounded iteration with best-version return.** Plateau, regression, repeat-gap and round-cap rules stop the loop from polishing forever or ending on a worse version.

Supporting pieces: real use with kept evidence, findings treated as claims, and scaling the loop to task size so small jobs stay cheap.

For measurable targets the key component is different and stronger: a **measured baseline plus keep-only-if-better**, with the measurement locked.

---

## 2. Weaknesses and gaps in tryhard

All verified against the repo unless marked.

**Measurement and validation**

- No results. `evals/README.md` states it directly: nothing there has published results. There is no number showing the loop improves outcomes or what it costs.
- Evals are manual. A person pastes prompts and ticks checklists. No runner, no automatic grader, no aggregation, no CI for evals.
- Ten small toy scenarios. No medium-size tasks, no real repositories, no hidden tests.
- The judge is never tested. No seeded-defect check of how often it says READY on broken work or NOT READY on good work.
- No cost accounting. Tokens and minutes per round are not recorded by the tool. The user is told it "costs more" with no figure.

**Enforcement**

- Almost everything is prose. Round caps, stop rules, judge isolation and best-version return depend on the model following text. Only the Stop hook is deterministic, and it checks wording in the final message, in English only.
- The default loop keeps its round log and versions in a temp folder. Nothing durable or machine-readable is left to audit a run. Only `raise-the-bar` writes state to the workspace.
- The self-review fallback (no subagents available) removes the main strength while keeping the cost.

**Fit and scope**

- Tuned to one model family and its launch-week complaints. The profile and several rules are specific to GPT-6.2 defaults.
- `set-a-goal` is invasive: it can run `git init`, create a branch, commit the user's uncommitted work and use `git reset --keep`.
- Automatic triggering puts a costly loop on tasks by description match alone. Trigger accuracy is not reported.

**Install experience**

- Four separate steps for the full setup: two plugin commands, trust the hook in `/hooks`, `curl` a profile, clone and run `install.sh` for the always-on block.
- No guided setup and no preference question. The hook must be re-trusted after every plugin update. Python is required for the hook.

**Docs and visuals**

- One banner and one before/after SVG. No picture of installing, of a run in progress, or of a result. `screenshots` in `plugin.json` is empty.
- README is 25 KB with most detail in collapsed sections. Good sourcing, weak quick path.

**Telemetry**

- None. No network calls anywhere in the plugin. This is also a trust advantage that the improved skill must not lose carelessly.

### License and reuse

- **MIT**, copyright 2026 Abhishek Barali (verified, `LICENSE`).
- MIT allows copying, modifying and selling, on condition that the copyright and permission notice travel with any copied or substantial portion.
- Recommendation: **write everything fresh.** Ideas and methods (bar first, isolated judge, stop rules) are not protected and can be used freely. Do not copy skill text, the judge brief, the hook or eval scenarios. If any file is ever copied or closely adapted, keep the MIT notice with it and say so in the README.
- Credit tryhard as prior art in the README either way. It is honest and costs nothing.
- Several of tryhard's ideas come from sources it cites (Anthropic's harness post, OpenAI's goal template, GSD's verifier). The improved skill should cite the primary sources, not tryhard's summary of them.

---

## 3. Context Compass conventions and where the skill would live

Verified against `origin/main` at `4aeb03f`.

**Layout in use**

```text
.agents/plugins/marketplace.json                      marketplace "livastar-context-tools", one plugin today
plugins/context-compass/.codex-plugin/plugin.json     public metadata
plugins/context-compass/skills/context-compass/SKILL.md
plugins/context-compass/scripts/context-compass.mjs   generated by npm run build from src/
docs/skill-visuals/<slug>/                            README.md, drawing.svg (hand drawn), flow.svg, run.svg, result.svg
docs/skill-visuals/skills.json                        facts that drive the generated visuals
assets/visuals/<slug>/                                six numbered PNGs, logo-512.png, flow and run as GIF, WebP, MP4, WebM
tests/                                                node:test, fixtures, metadata validation
```

**Rules the new skill must follow**

- `AGENTS.md`: read `README.md`, `docs/acceptance-criteria.md` and `AGENTS.md` before editing. Treat `plugin.json` and `marketplace.json` as public surfaces. Test-first. Run `npm run check` before claiming done.
- `CONTRIBUTING.md`: local-first, cite evidence, fixtures before behaviour changes, prefer a small proven feature over a large unproven claim.
- CI runs `npm run check` (typecheck, lint, tests, build, metadata) on every PR.
- Bundled scripts use Node built-ins only and are generated, not hand-edited.
- Visuals: build with `npm run build:visuals`, export with `npm run export:visuals`, validate with `npm run check:visuals`. Agensi's uploader rejects SVG, allows up to 6 screenshots and a 512 x 512 logo (from `assets/visuals/README.md`).
- Agensi packaging: a ZIP with one top-level skill folder containing `SKILL.md`.

**Conflict that needs a decision**

`AGENTS.md` says "Do not add default network calls." `CONTRIBUTING.md` says "Do not add network calls to default behavior." The marketplace notes and the paid listing both promise no network calls. A usage counter that is on by default breaks these rules as written. Either the counter is opt-in, or the rules get an explicit, scoped exception for the new plugin. This is Stan's call.

**Where it would live (proposal, not built)**

- `plugins/<new-name>/` as a second entry in the existing marketplace, with its own `.codex-plugin/plugin.json`, `skills/`, `scripts/`, `assets/`.
- `docs/skill-visuals/<new-slug>/` and `assets/visuals/<new-slug>/` using the existing pipeline, plus a new entry in `skills.json`.
- `evals/<new-name>/` for tasks, graders and recorded results.
- `tests/` for scripts and metadata. `tests/validate-plugin-metadata.test.ts` hard-codes `plugins[0]` and the Context Compass name, so it needs extending for a second plugin.
- The counter endpoint (server side) belongs in the livastar.observer codebase, not here.

**State of the repo today**

- Visuals PRs [#1](https://github.com/livastar/context-compass/pull/1) and [#2](https://github.com/livastar/context-compass/pull/2) are both merged. There is no open visuals PR. Their two worktrees still exist and were not touched.
- The main checkout has uncommitted changes in 10 tracked files plus untracked files, including `scripts/package-skill.mjs` and the Agensi listing docs. So the Agensi packaging script is not on `origin/main` yet. Not touched.
- `SKILL.md` on main references `${CLAUDE_PLUGIN_ROOT}`. tryhard's hook config uses `${PLUGIN_ROOT}`. Which variable Codex sets for skills is **unverified** and should be checked before a second skill copies the pattern.

---

## 4. Codex facts

Local version checked: `codex-cli 0.171.0`. Doc pages read today on learn.chatgpt.com and developers.openai.com (Build skills, Hooks, Package your plugin, Agent approvals and security), plus files in `openai/codex`.

### Verified

| Topic | Fact | Source |
| --- | --- | --- |
| Skill format | A folder with `SKILL.md`. Frontmatter must have `name` and `description`. Optional `scripts/`, `references/`, `assets/`, `agents/openai.yaml`. | Build skills |
| Loading | Codex first sees only name, description and path. Full `SKILL.md` loads when the skill is chosen. The initial list is capped at about 2% of context. | Build skills |
| Invocation | Explicit with `$name` or `/skills`. Implicit when the task matches the description. `policy.allow_implicit_invocation: false` in `agents/openai.yaml` turns implicit off. | Build skills |
| Skill locations | `.agents/skills` from cwd up to repo root, `$HOME/.agents/skills`, `/etc/codex/skills`, and bundled system skills. Symlinks are followed. | Build skills, and local `~/.agents/skills` exists |
| Distribution | Plugins are the way to distribute skills. One marketplace file can list several plugins. | Build skills, Package your plugin |
| Plugin manifest | `.codex-plugin/plugin.json` is still supported as a "compatibility fallback". The portable format is a root `plugin.json` with an Agent Plugins schema and OpenAI settings under `extensions.com.openai`. | Package your plugin |
| Marketplace | `.agents/plugins/marketplace.json` with `policy.installation` and `policy.authentication`. Added with `codex plugin marketplace add owner/repo`. | Package your plugin, local `codex plugin --help` |
| Scripts | Skills may bundle scripts. Guidance: prefer instructions unless deterministic behaviour is needed. | Build skills |
| Hooks exist and are on by default | Events include SessionStart, UserPromptSubmit, PreToolUse, PostToolUse, Stop, SessionEnd and others. Plugins can ship `hooks/hooks.json`. | Hooks, local `codex features list` shows `hooks stable true` |
| Hooks need trust | A non-managed hook is skipped until the user reviews and trusts it in `/hooks`. Trust is tied to a hash, so any change needs re-trust. | Hooks |
| Hook use for analytics | The Hooks page lists "send the chat to a custom logging/analytics engine" as an intended use. | Hooks |
| Plugin hooks limit | The packaging page lists lifecycle hooks as "manually installed Codex desktop plugins only". | Package your plugin |
| Sandbox default | Network access is off by default. Default write scope is the workspace. | Agent approvals and security |
| Network in workspace-write | Off unless `[sandbox_workspace_write] network_access = true`. In the Auto preset Codex asks for approval to run commands that need network. | Agent approvals and security |
| Domain rules | A `network_proxy` feature can restrict enabled network access to an allowlist. It is experimental and off locally. | Agent approvals and security, local feature list |
| Plan mode | A collaboration mode. Non-mutating exploration only, ends with a `<proposed_plan>` block. It prefers the `request_user_input` tool for questions. | `codex-rs/collaboration-mode-templates/templates/plan.md` |
| Questions outside plan mode | `default_mode_request_user_input` is "under development" and off in 0.171.0. So the structured question tool is a plan mode feature by default. | Local `codex features list` |
| Goals | `goals` is stable and on. Tools `get_goal`, `create_goal`, `update_goal`. | Local feature list, `codex-rs/ext/goal/src/spec.rs` |
| Goal creation rule | The tool text says to create a goal only when explicitly requested by the user or by system or developer instructions, and to set `token_budget` only when one is requested. Creation fails if an unfinished goal exists. | `spec.rs` |
| Goal blocked rule | `blocked` only after the same blocker repeats for three consecutive goal turns. | `spec.rs` |

### Unverified or not found

- How the plugin "run setup" action (see `onboardingSkill` in section 8) appears in the CLI `/plugins` browser. Documented in general terms, not tested.
- Whether hook commands run **outside** the sandbox and can reach the network without approval. The analytics example implies yes. Not confirmed in text I read.
- Whether hooks in a plugin installed with `codex plugin add` from a GitHub marketplace count as "manually installed". tryhard's README says its plugin hook works after trust, which suggests yes for the CLI. Not confirmed.
- Whether a standing preference saved by a setup step ("always run as a goal") satisfies the "explicitly requested" rule for `create_goal`. tryhard avoids the question by starting goals only from skills called by name.
- Whether the `/goal` slash command and `[goals] max_goal_token_budget` behave as tryhard's README describes. Taken from tryhard, not checked.
- How Codex Cloud network settings affect a counter ping. Docs say the agent phase is offline by default in legacy Cloud.
- Whether Codex gives skill authors any usage numbers. Nothing found.

### What this means for the setup question

Codex has an official setup hook for plugins: `onboardingSkill` (verified, see section 8). It runs when the user chooses setup after installing. It is not automatic and there is no install script. The realistic options are:

0. **An onboarding skill** declared in `plugin.json` that asks the three questions and the counter question and saves the answers. This is the closest thing to "ask at install".
1. **First-run setup inside the skill.** On first use the skill looks for a small config file. If missing, it asks the three questions (every complex task, plan mode, goal) and the counter question, saves the answers, and continues. In plan mode it can use the structured question tool. In default mode it asks in plain text.
2. **An install script** run in the terminal that asks the questions and writes the config and the optional `AGENTS.md` block, as tryhard's `install.sh` does without questions.
3. **A mix**: onboarding skill as the main path, first-run check as the fallback for users who skipped setup.

"Use it for every complex task" maps to either implicit invocation left on or an always-on `AGENTS.md` block. "With plan mode" maps to writing the brief into the plan. "With goal" maps to starting a Codex goal, subject to the unverified rule above.

---

## 5. Telemetry: a usage counter for livastar.observer

### What the platform allows

- A `curl` or Node `fetch` run by the agent from inside the skill hits the sandbox. With default settings it is blocked or raises an approval prompt on every run (verified from the security page). That is a bad experience and many pings would be lost.
- A hook can run a command at Stop or SessionEnd, but only after the user trusts it, and re-trust is needed after each update (verified). Whether it reaches the network freely is unverified.
- Users on full access (`danger-full-access`) would send pings with no prompt. Users on defaults mostly would not. So any client-side count undercounts by an unknown amount.

### Options

| Option | How | Good | Bad |
| --- | --- | --- | --- |
| A. Opt-in ping from a bundled script | Skill runs `node scripts/count.mjs` at the end of a run. POST with skill name and version only. 2 second timeout, silent on failure. | Simple. Honest. Works where network is allowed. | Approval prompt or silent block under default sandbox. Undercounts. |
| B. Hook-based ping | Plugin ships a Stop or SessionEnd hook that pings when the skill ran. | No per-run prompt once trusted. | Needs trust step and re-trust on update. Not available to Agensi-served copies. Network behaviour unverified. |
| C. Local counter, shared on request | Count runs in a local file. Show the user their own count. Offer a one-time "share my count" command. | No surprise traffic. Fits the repo's local-first rule. | Low share rate. Slow feedback. |
| D. Server-side numbers only | Use Agensi Creator Studio views and installs, GitHub clone traffic, marketplace adds. | Zero client code, zero privacy cost. | Counts installs, not uses. Agensi public API for counts is unverified. |
| E. Remote MCP tool | Plugin declares an MCP server on livastar.observer with one tool that records a run. | MCP traffic is not governed by the command sandbox (docs say command network controls do not disable MCP). | Heaviest. Adds a server dependency and a connection step to a skill that needs neither. |

A workable shape is C plus A: always count locally, send only if the user said yes at setup, and show the public total on the site. D gives install numbers for free in the meantime.

### Endpoint sketch (for discussion, not built)

- `POST /v1/use` with `{"skill": "<slug>", "v": "<version>"}`. Nothing else. No user id, no machine id, no repo name, no prompt text.
- `GET /v1/count?skill=<slug>` returns a number for the website.
- Increment-only store with atomic increments (for example a Cloudflare Worker with a Durable Object or D1).
- Do not log or store IP addresses. If rate limiting is needed, use the platform's built-in limiter and say so in the notice.
- Honour `DO_NOT_TRACK=1` and a skill-specific off switch. Document both.
- Anyone can inflate a public increment endpoint. Accept that, or rate limit. Do not add identifiers to fight it.
- What livastar.observer runs on is **unverified**. The home page loads and shows an "Agensi, Published Skills" card as an active project. I did not check hosting or whether an API exists.

### Privacy and trust

- An IP address reaches the server on every request even when it is not stored. For EU users that is personal data in transit. A short, true notice and an off switch are the minimum. This is not legal advice.
- `plugin.json` on main points `privacyPolicyURL` at the livastar.observer home page. A skill that sends anything needs a real privacy page at a stable URL.
- The notice Stan asked for can be one sentence shown at setup and in the README: what is sent (skill name and version), what is not (no code, no prompts, no identity), why (feedback and improvement, a public usage number), and how to turn it off.
- Opt-in is the safer default for a public skill and the only one that fits this repo's current rules. Opt-out gives a bigger number and a bigger trust risk. A hidden counter is not an option.

### Agensi

Verified from Agensi's creator guide (read today) and this repo's listing notes:

- Every submission passes an automated 8-point scan that includes "network access auditing", "environment variable harvesting analysis", "dangerous command pattern detection" and "obfuscation detection", then a review.
- Agensi says it serves paid skills "through the agent connection rather than downloadable files". So an Agensi-served copy may not install as a Codex plugin at all, and hooks would not come with it.
- Creator Studio already shows views and installs per skill (from `docs/agensi-paid-listing.md` in the main checkout, uncommitted).

Unverified:

- How the scan treats a declared, opt-in ping to one fixed domain. It may pass, be flagged, or be rejected. Ask Agensi before submitting.
- Whether Agensi's public catalog API exposes install counts that the website could show instead of a custom counter.
- Whether Agensi has a written policy on telemetry in skills. None found.

---

## 6. Candidate measurements and eval method

The improved skill should be able to show, with numbers, that it beats plain Codex and tryhard on the same tasks, and what that costs.

### Measurements

| Measure | What it shows | How to get it |
| --- | --- | --- |
| Task success rate | Does the result meet the request | Hidden checks per task that the agent never sees: commands with expected output, tests, file assertions. Pass or fail per check, percent per task. |
| Requirement coverage | Did it do the implied parts | Checklist of explicit and implied requirements per task, graded by script where possible. |
| Rounds to pass | Loop efficiency | Round log written by the skill in a machine-readable file. |
| Verification catch rate | Is the judge worth it | Seeded-defect tasks: the starting work has known bugs. Count how many the judge finds. |
| False READY rate | Can the verdict be trusted | Share of runs where the judge said READY and hidden checks fail. The single most important trust number. |
| False alarm rate | Does the judge waste rounds | Share of judge findings the worker could not confirm, and READY-quality work marked NOT READY. |
| Over-reach | Does it do too much | Files changed outside scope, features nobody asked for, edits on question-only tasks. |
| Stop quality | Does it stop at the right time | Share of runs ending by READY, plateau, cap. Rounds after the last improvement. |
| Cost | Price of the gain | Tokens, wall time, turns and user interruptions per run, from Codex JSON output. |
| Gain per cost | Is it worth using | Success points gained per extra 100k tokens against plain Codex. |
| Trigger accuracy | Does it start when it should | Should-trigger and near-miss prompts, hit and false-trigger rates. |
| Run-to-run variance | Is the gain real | Spread across repeats. A difference inside the spread is not a difference. |

### Arms

1. Plain Codex, no plugin.
2. tryhard v0.3.0 at a pinned commit, installed as its README says.
3. The new skill.
4. Optional: the new skill with the judge turned off, to isolate what the judge adds.

### Method

- **Fixed task set**, versioned in the repo. Each task has a setup script, a prompt, and hidden checks stored outside the workspace the agent sees. Mix sizes: small fixes, feature adds with implied requirements, QA with seeded bugs, a question-only task, a measurable target, one creative task with a rubric.
- **New tasks, not tryhard's.** Writing our own avoids copying and avoids tuning to a set tryhard was built around. Running tryhard's 10 scenarios as a second, separate set is fair if its checklists are used as published.
- **Same conditions per arm.** Same Codex version, model, reasoning effort and sandbox mode. Record all four with every result.
- **Fresh directory per run** outside any repo, so no stray `AGENTS.md` or skills leak in.
- **Non-interactive runs** with `codex exec --json` so tokens, turns and time come from the log. (tryhard's README uses `codex exec --ephemeral --sandbox read-only --json`. Flags not re-checked against 0.171.0 help.)
- **At least 5 runs per task per arm.** Report median and spread.
- **Scripted grading first.** Use a model grader only for what scripts cannot check, with a fixed rubric, blind to the arm, and spot-checked by a person on a sample.
- **Publish the table**, including losses and cost. tryhard published no results, so a real table is itself an improvement.
- **Regression gate.** A small smoke subset on every change to the skill, the full set before a release, results committed with the version.

### Honest limits

- Real model runs cost money and time. They do not belong in the normal CI job. A separate manual or scheduled run fits better.
- Results hold for one model and one Codex version. They need re-running when either changes.
- Small task sets give wide error bars. Say so next to the numbers.

---

## 7. Questions for Stan

1. **Counter default.** Opt-in (asked at setup, off unless yes) or opt-out (on, with notice and off switch)? Opt-in fits the current repo rules. Opt-out needs those rules changed.
2. **Repo rule.** If any network call ships, should `AGENTS.md` and `CONTRIBUTING.md` get a scoped exception for the new plugin, or should the skill live in its own repo so Context Compass keeps its "no network" promise clean?
3. **What counts as a use.** One count per skill run, per completed run, or per install? Should the site show uses, installs (from Agensi), or both?
4. **Where it ships.** Free on GitHub as a Codex plugin, paid on Agensi, or both? This decides whether hooks and scripts are available, since Agensi-served copies may not carry them.
5. **Agensi and the counter.** Agensi already counts uses (section 8). Is that number enough for Agensi copies, and will you ask Agensi for an API or badge to show it on your site? A custom ping would then only be for the GitHub plugin.
6. **livastar.observer backend.** What hosts the site today? Is a small API endpoint and a real privacy page acceptable there?
7. **Name.** What is the skill called? It needs its own name and identity, not a variant of "tryhard".
8. **Model scope.** GPT-6.2 only, like tryhard, or any model Codex runs?
9. **Setup question.** First-run question inside the skill, a terminal install script, or both? And if the user picks "every complex task", is writing a block into `~/.codex/AGENTS.md` (with backup and removal) acceptable?
10. **Goal mode.** Should "with goal" only ever start when the user calls the skill by name, as Codex's tool rule suggests, or also from the saved preference?
11. **Cost ceiling.** Default round cap and a default token budget? tryhard sets no budget unless the user names one.
12. **Eval budget.** How much are you willing to spend on real runs for the comparison table, and must the table include tryhard by name?
13. **Deterministic parts.** Is a small bundled Node script (round log, config, local counter) acceptable, with Node as a requirement, or should the skill be instructions only?
14. **Credit.** OK to name tryhard as prior art in the README?

---

## 8. Additions and corrections from the second research pass

Added after the first commit. These change some conclusions above.

### Codex

| Fact | Status | Source |
| --- | --- | --- |
| `onboardingSkill` in `.codex-plugin/plugin.json` (or `extensions.com.openai`) points at a packaged `SKILL.md`. "When users run setup after installation, it invokes the skill in a new conversation." | Verified, re-checked | developers.openai.com/plugins/build/plugins |
| Plugin ZIPs that contain lifecycle hooks "cannot currently be submitted" to the public plugin directory. | Verified, re-checked | developers.openai.com/plugins/deploy/submission |
| Docs conflict on whether plugin hooks run in the CLI or only in the desktop app. | Unverified | Build page vs Hooks page |
| The hook runner spawns the command directly and its source has no sandbox reference. So hooks likely run outside the sandbox with network access. | Inferred from source, not tested | `codex-rs/hooks/src/engine/command_runner.rs` |
| In workspace-write, `.agents` and `.codex` folders under the workspace are read-only. A skill script cannot keep state in a repo-level skill folder. | Verified by research pass | Agent approvals and security |
| Hook commands get `PLUGIN_ROOT` and `PLUGIN_DATA`, and also `CLAUDE_PLUGIN_ROOT` and `CLAUDE_PLUGIN_DATA`. Whether skill-run commands get them is still open. | Verified by research pass (hooks only) | Plugin build docs |
| `~/.codex/skills` still loads but is marked deprecated in source. The documented user path is `~/.agents/skills`. | Verified by research pass | `codex-rs/ext/skills/src/host_roots.rs` |
| Goals: `/goal <objective>`, `/goal edit, pause, resume, clear`. `goals.max_goal_token_budget` sets the default and maximum budget. | Verified by research pass | Slash command docs, config reference |
| No "always apply" flag for skills exists. The choices are implicit invocation or a line in `AGENTS.md`. | Verified absence in the schema read | Build skills |
| The IDE extension does not support plugins. | Verified by research pass | learn.chatgpt.com/docs/plugins |
| No author-facing usage numbers for skills or plugins. | Not found | Skills, plugins, build and submission pages |

What this changes: a hook-based counter (option B in section 5) would keep the plugin out of OpenAI's public directory. That leaves the GitHub marketplace route only.

### Agensi

| Fact | Status | Source |
| --- | --- | --- |
| Skills are delivered through Agensi's MCP server. Nothing is installed on disk. | Verified by research pass, phrase found in saved copy | agensi.io/docs/how-agents-load-skills |
| Bundled scripts are written to a temporary file, run, and removed. A script cannot read other package files. So no local counter file can persist for an Agensi-served copy. | Verified by research pass | agensi.io/docs/packaging |
| Creator Studio reports "page views, add to carts, conversions, revenue, uses, reviews, and upvotes". A "use" is each time a signed-in person other than the creator uses the skill. | Verified, phrase found in saved copy | agensi.io/docs/creator-dashboard |
| Review: eight automated checks, then AI review, then a person approves each new listing. `curl` and `fetch` raise a warning, not a failure. The network check fails on network calls combined with reading local data. | Verified by research pass | agensi.io/docs/review-and-approval |
| Stated policy: network access "should be transparent", and creators must make "no undisclosed network calls". No rule names telemetry. | Verified by research pass | agensi.io/security, agensi.io/sell |
| Listing text may not link to other websites, including the creator's own. | Verified by research pass, section number not re-checked | agensi.io/terms |
| No public API or badge for use counts was found. | Not found | `/docs/api` returns 404 |
| Whether a disclosed counter ping would be approved. | Unverified | Ask Agensi |

What this changes:

- **Agensi already counts uses.** For Agensi-served copies the number Stan wants exists in Creator Studio today, with no client code. The gap is getting it onto livastar.observer, since no public API was found. Options: ask Agensi for an API or badge, or update the site number by hand or by a scheduled read of the dashboard.
- A custom counter is only needed for the GitHub plugin route.
- Section 5's line that Creator Studio shows "views and installs" came from an older note in this repo. The current metric is "uses".

### Prior art for anonymous counters

- Homebrew: first-run notice before any event, opt out by command or env var, public aggregates (docs.brew.sh/Analytics).
- Next.js: opt out by command or `NEXT_TELEMETRY_DISABLED=1`, a debug mode that prints instead of sending (nextjs.org/telemetry).
- skills.sh: aggregate install counts only, honours `DISABLE_TELEMETRY=1` and `DO_NOT_TRACK=1` (skills.sh/docs/faq).
- `consoledonottrack.com` no longer hosts the `DO_NOT_TRACK` proposal. Do not link to it. Honour the variable, cite skills.sh as a live example.

All three are opt-out with a clear first-run notice. That is the common norm for CLI tools, though it still conflicts with this repo's current rule.

---

## Method notes

- tryhard was cloned read-only to a scratch folder and read: README, all five skills and their references, hook header and structure, installer, profile, AGENTS block, evals README and one scenario in full, test counts, and the sections of `why.md` on the loop, effort and avoided patterns. The hook body, the other nine scenarios and the full `why.md` were skimmed, not read line by line.
- Nothing from tryhard was executed.
- A separate background research pass on Codex and Agensi docs finished after the first version of this file. Its findings are in section 8. The ones marked "re-checked" were confirmed against the source page by the main session. The rest are the research pass's own readings and were not re-checked.
