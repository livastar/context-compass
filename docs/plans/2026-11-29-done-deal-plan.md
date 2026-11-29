# Done Deal: plan for a budgeted, verified finishing skill for Codex

Date: 2026-11-29
Status: plan only. No skill code is written yet.
Working name: `done-deal` (open decision P3).
Source research: [docs/research/2026-11-29-tryhard-analysis.md](https://github.com/livastar/context-compass/blob/docs/tryhard-analysis/docs/research/2026-11-29-tryhard-analysis.md) in draft PR [livastar/context-compass#3](https://github.com/livastar/context-compass/pull/3).
Prior art: [AbhishekBarali/tryhard](https://github.com/AbhishekBarali/tryhard) v0.3.0, MIT. This skill is original work. tryhard is credited as prior art and no text is copied.

---

## 0. Approval checklist

Stan can reply "approve all as recommended", or name the ids to change.

Decisions D1 to D11 are already settled and are recorded in section 4. The items below are the ones still open.

| Id | Question | Recommended answer |
| --- | --- | --- |
| A1 (P3) | Skill name | `done-deal`. You agree the deal (criteria and max spend), it gets done, and it is proven done. Backups: `proof-loop`, `fair-finish`. Check the name is free on Agensi before the listing. |
| A2 (P1) | Eval size | 12 tasks x 3 runs x 2 arms (72 runs). 6 tasks is too few to show a pass rate difference. |
| A3 (P1) | Ship thresholds | The six thresholds in section 5.4. |
| A4 (P2) | Visuals | Settled on 2026-11-29 as D11. No answer needed. |
| A5 (P4) | Token counts | Run the full flow as a Codex goal with the approved budget as `token_budget`. Codex then reports real token use and enforces the cap itself. Fall back to rough counting when no goal can be started, and say so in the report. |
| A6 (P4) | Onboarding | `onboardingSkill` points at the same main skill, which starts with setup when no settings exist. If Codex refuses that, add a thin setup skill of about ten lines that only hands over to the main skill. |
| A7 (P5) | Price table upkeep | A dated JSON table in the repo, no runtime fetch. A monthly scheduled CI job opens an issue when the table is older than 45 days. Every price line shows the table date. |
| A8 (P6) | Always-on safety | Three switches: `done-deal skip` (this prompt), `done-deal off` (this session), `done-deal uninstall` (removes the always-on line). It yields to any skill the user calls by name and never runs inside its own verifier. |
| A9 | What counts as one use | One approved full-flow run. Prompts below the threshold are not counted, so no network call happens on small prompts. |
| A10 | Price label | Show the price as "API list price equivalent". Users on a ChatGPT plan do not pay per token, so the dollar figure is a size guide for them, not a bill. |
| A11 | Repo rule wording | Change "Do not add default network calls" in `AGENTS.md` and `CONTRIBUTING.md` to keep the rule and name the one exception: an opt-in, disclosed counter ping in the `done-deal` plugin, off by default. |
| A12 | Counter endpoint | The contract in section 7.2, built in the website repo in a separate PR. This plan does not touch the website. |
| A13 | Non-interactive runs | Under `codex exec` nobody can approve a budget, so the skill only adds the one-line cost note unless a preset budget is passed in. |
| A14 | Eval spend | Approve a spend cap for the 72 runs before WP5 starts. The cap is set after the WP0 pilot of 2 tasks gives a real cost per run. |

---

## 1. Summary and what the user gets

In plain words: before Codex starts a larger task, it tells you what "done" will mean and the most it will cost. You agree. It works inside that limit. A separate fresh check decides whether it is really done. It stops the moment the check passes and shows you what it spent.

What the user gets:

- **A price before the work.** An estimate in tokens and dollars, and a budget of twice the estimate that is the hard maximum. Nothing is spent past it without a yes.
- **A clear finish line.** 3 to 7 pass or fail criteria that the user agrees to before anything starts.
- **A second opinion that counts.** After each round a fresh check with no memory of the work re-reads the original ask and the criteria. Technical work is checked by running things. Written work is checked against the criteria as a rubric.
- **No wasted rounds.** It stops at the first verified pass, even with budget left. If a round fails, it changes approach and says so.
- **A receipt.** Criteria ticked or failing, rounds used, tokens and dollars spent against the budget.
- **Small prompts stay small.** Below the user's threshold the prompt just runs, with a one-line cost note.
- **Works for any task.** A code fix, a letter, a plan, an analysis.

What the user gives up: the checks cost tokens. The eval in section 5 exists to show the price of that and what it buys.

---

## 2. The key component and strategy

Three things together produce precise results. Each one alone is weak.

1. **A finish line agreed before the work.** The criteria are written, pass or fail, and owned by the user. This removes "done" as a matter of opinion and gives the check something exact to test.
2. **A check that did not do the work.** The verifier starts with fresh context. It gets five inputs only: the original ask, the agreed criteria, the result, how to run or open it, and the budget left for checking. It does not get the worker's summary or reasoning. It starts from "not done" and must show its own evidence for every criterion. Only its pass counts. Research cited in the source file shows that self-graded work skews positive, so this separation is what makes the second opinion worth its cost.
3. **A hard budget with a stop rule.** The loop is bounded by money the user approved, not by a fixed round count. It never starts a round it cannot afford to verify. It stops at the first verified pass.

What is new compared with tryhard: the user owns the criteria, cost is estimated and capped up front in tokens and dollars, the approach changes after a failed round, the scope covers non-technical work, and results are measured and published.

---

## 3. The flow of one run

| Step | What happens | Who decides | Cost rule |
| --- | --- | --- | --- |
| 0. Settings | On first use only: ask the setup questions (section 7.1) and save the answers. | User | A few hundred tokens, once. |
| 1. Size check | Estimate the new tokens the task will add: files to read, tool output, text to write, reasoning. Fixed session overhead is left out. No tool calls are made for this. | Skill | Must stay tiny. It runs on every prompt. |
| 2. Gate | Below the threshold (default about 5,000): run the prompt normally and end with one line: tokens and dollars spent. Stop here. Above it: continue. | Skill, by the user's threshold | None. |
| 3. Criteria | Propose 3 to 7 pass or fail criteria from the ask. The user accepts, edits or replaces them. Nothing starts until agreed. | User | Small. |
| 4. Approaches | List 2 or 3 ways to do it with a rough token and dollar figure each. Pick one and give one line on why. Ask the user only if the options differ by about 2x or more in cost, or differ in risk. | Skill, or user on a large gap | Small. |
| 5. Approval card | Show: criteria, chosen approach, estimate, budget (2x estimate), dollar price for both, price table date. The user accepts or changes the budget. | User | None until yes. |
| 6. Start | Start a Codex goal with `token_budget` set to the approved budget, when a goal can be started. Otherwise track spend by rough counting and say so. | Skill | Counting starts here. |
| 7. Round | Do the work with the chosen approach. At a real decision point with several valid options, show the options with a rough cost each and ask. | Skill, user at decision points | Before each round: check spend. Do not start a round unless the round plus its check fits in what is left. |
| 8. Verify | Fresh-context check. Technical: run tests, build, linters, open the result. Non-technical: score each criterion as a rubric with quoted evidence. Output: pass or fail per criterion, and an overall verdict. | Verifier | Counts against the budget. |
| 9a. Pass | Stop now, even with budget left. Go to 10. | Skill | No more spend. |
| 9b. Fail, budget left | Switch to another approach from step 4, or a new one aimed at the failing criteria. Say which and why. Go to 7. If the same criterion fails twice with two approaches, stop and ask. | Skill | As step 7. |
| 9c. Budget out | Stop. Show done versus failing criteria. Ask whether to extend, with a new estimate for what is left. Never continue without a yes. | User | Zero without a yes. |
| 10. Report | Criteria ticked or failing with evidence, rounds, approach changes, tokens and dollars estimated versus actual versus budget, and how exact the count is. | Skill | A small reserve (about 3 percent of budget) is held back for this. |
| 11. Count | GitHub plugin only, and only if opted in: send one counter ping. Fails silently. | User setting | One small request. |

Plan mode and goal mode are ways the run can work, not install choices (D10). In plan mode steps 3 to 5 are written into the plan and nothing is changed until the user leaves plan mode. Goal mode is how step 6 gets real counts and a hard cap.

---

## 4. Decisions

Cost to change: Low means a text edit in one file. Medium means edits across skill, scripts, tests and copy. High means a redesign or a redo of the eval.

| Id | Decision | Why | Alternatives considered | Cost to change |
| --- | --- | --- | --- | --- |
| D1 | **Token budget.** Before starting, estimate the task in tokens, double it as the budget, ask the user to accept or change it, and work inside it. Resolved open point: Codex exposes real counts in two places. The goal tools report token use and remaining budget, and Codex enforces a goal's `token_budget` itself. Session log files also record input, cached, output and reasoning tokens. So: real counts in goal mode, rough counts otherwise, and the report says which. | The user knows the maximum spend before any work. A hard cap enforced by Codex is stronger than a promise in a prompt. | Fixed round cap (tryhard: 3 or 8 rounds), which hides cost. No budget. Budget equal to the estimate, which fails too often because estimates are rough. | Medium. The multiplier is one setting. Dropping goal mode moves every run to rough counting. |
| D2 | **Stop rule.** Stop at the first verified pass even with budget left, and report spend. If the budget runs out first: stop, show done versus failing, ask to extend. Never spend past the budget without a yes. | Extra rounds after a pass burn money and can make the result worse. A cap that bends is not a cap. | Use the full budget to polish. Auto-extend by a fixed percent. | Low for the wording. High for trust if the cap is ever loosened. |
| D3 | **Price.** Show tokens and dollars, estimated before and actual after, from a dated per-model table with separate input, output and cached rates. State that the price is only as exact as the token counts Codex exposes. The table is versioned and updatable. | People think in money. A dated table is honest about going stale. | Tokens only. Fetch live prices at run time, which breaks the no default network rule. | Low. The table is one JSON file. |
| D4 | **Threshold.** Set by the user at install, default about 5,000 estimated tokens. Below it the prompt runs with a one-line cost note after. Above it the full flow runs. At each real decision point with several valid options, show the options with a rough cost each and ask. | Always-on must not tax small prompts. Choices with a price are the user's to make. | Trigger by description match (tryhard), which is unpredictable. Always run the full flow. | Low for the value. Medium if the gate moves from tokens to another signal. |
| D5 | **Counter.** Agensi copies use Agensi's own use count from Creator Studio, with no client code. The ping exists only in the GitHub plugin, opt-in at install, payload is skill name, version and one use, nothing else. Stan shows the numbers on livastar.observer. A separate PR handles the website. Agensi has no API, so its number is entered by hand for now, and Stan asks Agensi for an API or badge. | Agensi serves skills from its server with nothing on disk, so a client counter cannot persist there, and the number already exists. Opt-in keeps this repo's local-first promise. | Opt-out with a notice (the Homebrew and Next.js norm), which conflicts with repo rules. A hook-based ping, which blocks OpenAI directory submission and needs hook trust. | Low to remove. Medium to make opt-out: rule changes, new copy, likely a new Agensi review. |
| D6 | **Success criteria.** The user defines or agrees the criteria. The skill may propose 3 to 7 pass or fail criteria. Nothing starts until agreed. A separate fresh-context pass re-reads the original ask and the criteria after each round. Technical tasks run real checks. Non-technical tasks are checked as a rubric. Only a verified pass counts as done. | The user is the only one who knows what done means. A fresh check removes the worker's bias. | Skill writes its own bar (tryhard). Self-review in the same context. | High. This is the core of the skill and of the eval. |
| D7 | **One skill.** One behaviour, one `SKILL.md`. The same skill is packaged for Agensi (served through Agensi's MCP, nothing on disk) and as a GitHub Codex plugin (`onboardingSkill` setup at install, plus the optional ping). Setup questions (budget handling, threshold, counter opt-in) are asked at first use in both. | Two behaviours would need two evals and would drift. | Separate lite and full skills. Five skills like tryhard. | Medium. Splitting later means new packaging and tests. |
| D8 | **Scope.** Any task, technical or not: a letter, a plan, an analysis, a code fix. | The agreed-criteria method does not depend on code. A wider audience on Agensi. | Coding only, which is easier to verify. | Medium. The eval set and rubric path would be cut. |
| D9 | **Approach selection.** After criteria are agreed and before round one, list 2 or 3 candidate approaches with rough token and dollar estimates, pick one with one line on why, and ask only when options differ a lot in cost (about 2x or more) or in risk. If a round fails, switch approach and say so. | Repeating a failed approach is the main waste in loops. Showing the options makes the cost visible. | Single approach, retry on failure. Always ask the user. | Low for the 2x number. Medium to remove the step. |
| D10 | **Install activation.** At install the user agrees to run the skill on every prompt and on every decision along the way: always-on, subject to the D4 threshold. Plan mode and goal mode are not install choices. They are ways the skill can work on a task. | One clear consent beats three mode questions. The threshold keeps always-on cheap. | The three original install choices (every complex task, plan mode, goal). By-name only. | Medium. Always-on is carried by a line in the user's `AGENTS.md`, since Codex has no always-apply flag for skills. |
| D11 | **Visuals.** Designed animated explainers, 6 images: hero, install in 3 steps with the setup questions, the approval card, a run, the result, the proof chart. Delivered as PNG and GIF. Plus one real recorded run of the skill, made once the skill works. Agensi format limits apply: PNG or GIF, up to 6 screenshots, 10 MB each, no SVG. | Designed explainers are clear and can be made before the skill is finished. A real recording proves the skill exists and behaves as shown. The Agensi gallery sets the count and formats. | Real screenshots only, which are hard to read and cannot be made early. Designed images only, which prove nothing. Video only, which the Agensi gallery slots do not take. | Low for a single image. Medium to change the set: sources, exports and the listing are redone. |

### How each decision is carried out

- **D1 estimate method.** The estimate is the sum of: tokens to read the needed inputs, tokens to produce the output, expected tool output, one verification pass per expected round, times the expected rounds (default 1.5). It is shown as a single figure with the words "rough estimate". The eval measures how good it is (section 5.2, estimate accuracy).
- **D1 fallback.** A goal cannot be started when an unfinished goal already exists or goals are off. Then the skill counts roughly (about 4 characters per token for text it reads and writes) and the report line says "rough count, not from Codex". On the GitHub plugin a bundled script may read the real split from the session log instead. Finding the right log file from inside a session is unverified (P4).
- **D3 dollars from a goal.** The goal tools report a token total. The input, output and cached split needed for an exact price is in the session log. Without the split the skill prices the total at a blended rate from the table and says "price is approximate".
- **D5 honest undercount.** Codex's default sandbox has network off. The ping will sometimes need an approval or fail. It fails silently and is never retried or batched, because a batch would send more than "one use". The public number is therefore a floor, and the site copy should say "at least".
- **D6 isolation.** The verifier is a fresh subagent with no forked history. If subagents are not available, the check runs in the same context, the report says "checked in the same context, weaker", and the result is labelled "unverified pass", not "done".
- **D10 always-on mechanism.** GitHub plugin: setup offers to add a two-line block to the user's `AGENTS.md`, shows the exact lines, and writes only on yes. Agensi: setup shows the same two lines for the user to paste, since nothing from Agensi is on disk. Removal is the `done-deal uninstall` phrase or deleting the block.
- **Settings storage.** One small JSON file in the user's home config folder, written by the agent with the user's approval. If it cannot be written (sandbox, or the user says no), the skill uses defaults and asks again next session. It never stores settings in the repo, since `.agents` and `.codex` are read-only in the default sandbox.

---

## 5. Measurement plan

The claim to prove: with the same task and the same criteria, the skill finishes correctly more often than plain Codex, never breaks its budget, and the extra cost is known.

### 5.1 Design (P1, recommended)

| Item | Value |
| --- | --- |
| Tasks | 12 fixed tasks: 6 technical (bug fix with hidden tests, small feature, refactor with a regression trap, build failure, config change, data script) and 6 non-technical (formal letter, project plan, analysis of a given dataset summary, summary of a long document, comparison memo, rewrite to a style guide). |
| Criteria | 4 to 6 pass or fail criteria per task, written and frozen before any run, hidden from both arms. Technical criteria are scripts. Non-technical criteria are rubric lines. |
| Seeded traps | 4 of the 12 tasks contain a trap where the obvious first answer fails one criterion. These measure false "done" claims. |
| Arms | A: plain Codex. B: Codex with the skill. Same model, same Codex version, same effort setting. |
| Runs | 3 per task per arm, so 72 runs. |
| Smaller option | 6 tasks x 3 runs (36 runs). Cheaper, but one task flipping moves the pass rate by 17 points. Not recommended. |
| Approvals in arm B | A scripted user accepts the proposed criteria and the 2x budget without edits. The grading still uses the frozen hidden criteria, so weak proposed criteria show up as lost points. |
| Grading | Technical: hidden scripts, no model in the loop. Non-technical: a blind grader model scores each rubric line with no knowledge of the arm. Stan spot-checks 20 percent by hand. Disagreement over 10 percent means the rubric is rewritten and the task regraded. |

### 5.2 Metrics and definitions

| Metric | Definition |
| --- | --- |
| Pass rate | Share of runs where every hidden criterion passes. The headline number. |
| Criteria pass rate | Share of single criteria passed across all runs. Shows partial progress. |
| False done rate | Share of runs that reported done or pass while at least one hidden criterion fails. |
| Rounds | Work rounds per run in arm B. |
| Tokens | Total tokens per run from the Codex JSON log, split into input, cached and output. |
| Dollars | Tokens priced with the dated table. |
| Time | Wall clock seconds per run. |
| Budget breaches | Runs in arm B where spend passed the approved budget without a yes. |
| Estimate accuracy | Actual tokens divided by estimated tokens, per run. Also the share of runs that finished inside the 2x budget. |
| Cost per extra pass | Extra dollars spent by arm B divided by extra full passes gained over arm A. |
| Gate accuracy | On 20 extra small prompts: share correctly left below the threshold. |

### 5.3 How progress is shown

- **Before:** arm A results, run once at the start and frozen as the baseline.
- **After each skill version:** arm B rerun on the same tasks. One row per version in `evals/results/history.md` with date, skill version, model, Codex version and every metric above.
- **The proof chart** (visual 6): pass rate for A and B as two bars, with median dollars per run under each bar and the false done rate as a small second pair.
- Losses are published too. A task where the skill loses or costs far more stays in the table.

### 5.4 Thresholds for "good enough to ship" (A3)

| Threshold | Value |
| --- | --- |
| Pass rate | Arm B at least 15 points above arm A. |
| False done rate | Arm B at most 5 percent, and lower than arm A. |
| Budget breaches | Zero. |
| Inside budget | At least 90 percent of arm B runs finish or stop inside the 2x budget. |
| Cost | Median arm B dollars at most 2.5 times arm A on tasks above the threshold. |
| Gate | At least 90 percent of small prompts stay below the threshold, with overhead under 300 tokens each. |

If the pass rate threshold is missed but false done improves, ship as beta with the real numbers shown. If budget breaches are not zero, do not ship.

### 5.5 Running it reproducibly

- One command: `npm run eval:done-deal`. It is manual and not part of `npm run check` or CI, because it costs money.
- Runs use `codex exec --json` in a fresh copy of each task fixture, with the model, effort and Codex version pinned and written into the results.
- Raw JSON logs are kept under `evals/done-deal/results/<date>/` so any number can be recomputed.
- The task set and criteria are frozen by a hash recorded in the results. Changing a task starts a new baseline.
- How the scripted user answers approvals under `codex exec` is a WP0 spike. The fallback is a preset file with the criteria answer and budget, used only by the eval.

---

## 6. Usage notice

Short form, shown at setup and in the listing:

> This skill can count how often it is used. If you say yes, each full run sends three things: the skill name, its version, and "one use". Nothing about you, your prompts, your files or your machine is sent. The count is used for feedback and improvements, and the total is shown publicly. It is off unless you turn it on, and you can turn it off at any time.

Agensi listing form:

> Usage of this skill is counted by Agensi, like every skill on Agensi. The skill itself sends nothing. The count is used for feedback and improvements.

Rules behind the notice: opt-in only, honour `DO_NOT_TRACK=1` and `DISABLE_TELEMETRY=1` even after a yes, no identifiers, no IP storage on the server, a `--dry-run` mode that prints the payload instead of sending it.

---

## 7. Install and first-use copy

Dollar figures below are examples to show the layout. They are not real prices.

### 7.1 Setup (first use, both channels)

> **Done Deal setup. Three quick questions.**
>
> 1. **Run on every prompt?** I will check the size of each prompt. Small ones just run, with a one-line cost note. Larger ones get the full flow: agreed criteria, a budget you approve, a fresh check, a receipt. I will also show priced options at real decision points. (yes / no, call me by name only)
> 2. **Where is the line between small and large?** Default: about 5,000 estimated tokens. (keep / set a number)
> 3. **Count uses?** *(GitHub plugin only)* [short notice from section 6] (yes / no)
>
> You can pause me any time: `done-deal skip` for one prompt, `done-deal off` for this session.

### 7.2 Counter contract (GitHub plugin only)

```text
POST https://livastar.observer/v1/use
Body: {"skill":"done-deal","v":"0.1.0"}
Reply: 204. No cookies. No identifiers. IP address not stored.

GET https://livastar.observer/v1/count?skill=done-deal
Reply: {"skill":"done-deal","uses":1234}
```

The endpoint is built in the website repo in a separate PR. The Agensi number is added by hand on the site until Agensi offers an API or badge.

### 7.3 Approval card

```text
DONE DEAL  ·  approval needed

Done means:
  1. All existing tests pass
  2. New test covers the empty-cart case
  3. No change to the public API
  4. Lint is clean

Approach: fix in the cart reducer (cheapest, lowest risk)
  Other options: rewrite the totals helper (about 2x), patch at the UI (risky)

Estimate:  42,000 tokens   about $0.21
Budget:    84,000 tokens   about $0.42   (most I will spend)
Prices: API list price equivalent, table dated 2026-11-29

Reply: yes  /  change budget  /  edit criteria
```

### 7.4 Below-threshold note

```text
Done Deal: small task, ran directly. About 2,100 tokens, about $0.01.
```

### 7.5 Budget ran out

```text
DONE DEAL  ·  budget reached, stopped

Passing:  1, 3, 4
Failing:  2 (new test still fails on the empty-cart case)
Spent:    84,000 of 84,000 tokens   about $0.42
To finish I estimate 20,000 more tokens, about $0.10.

Reply: extend by 20,000  /  extend by another amount  /  stop here
```

### 7.6 Receipt

```text
DONE DEAL  ·  done, verified

  ✓ 1. All existing tests pass          (ran: npm test, 48 passed)
  ✓ 2. New test covers empty cart       (ran: npm test cart.empty)
  ✓ 3. No change to the public API      (diff of exports is empty)
  ✓ 4. Lint is clean                    (ran: npm run lint)

Rounds: 2   (round 1 failed criterion 2, switched approach)
Spent:  51,300 tokens  about $0.26   estimate 42,000   budget 84,000
Count:  from Codex goal usage. Price is approximate.
```

---

## 8. Visuals plan (D11, settled)

Six designed animated explainers, in the order the Agensi gallery shows them. Agensi limits: PNG or GIF, up to 6 screenshots, 10 MB each, no SVG. So sources are SVG and exports are PNG and GIF, as the repo already does for the other skills. Each image has a PNG still for the gallery and a GIF of its animation.

| No. | Image | Shows | Format |
| --- | --- | --- | --- |
| 1 | Hero | One line promise, and the three parts: agree, work inside the budget, verified. | PNG and GIF |
| 2 | Install in 3 steps | Add marketplace, install, run setup, with the three setup questions. | PNG and GIF |
| 3 | Approval card | Criteria, budget and dollar price, as in 7.3. | PNG and GIF |
| 4 | A run | Rounds, a failed check, the approach switch, running cost against the budget bar. | PNG and GIF |
| 5 | Result | Criteria ticked, spend versus estimate versus budget. | PNG and GIF |
| 6 | Proof chart | Eval results from section 5.3. Built from the real results file, never drawn by hand. | PNG and GIF |

- Images 1 to 5 are built by the existing visuals scripts and do not wait for the skill.
- One real recorded run of the skill is added as `run-recorded.gif` once the skill works (after WP1 to WP3). It is a real session, not a redraw. If it would pass 10 MB it is trimmed or split, never faked.
- Image 6 cannot be made until the eval has run. Until then the slot holds the flow overview.
- Every dollar figure in images 3 to 5 carries the label "example".
- Checks: `npm run check:visuals`, plus a test that every export is PNG or GIF, that no SVG is in the upload set, that the gallery set is at most 6, and that each file is under 10 MB.

---

## 9. Packaging for both channels

One source of truth: `plugins/done-deal/skills/done-deal/`.

| | GitHub Codex plugin | Agensi |
| --- | --- | --- |
| Delivery | `codex plugin marketplace add livastar/context-compass`, then install `done-deal` from the `livastar-context-tools` marketplace. | Served through Agensi's MCP server. Nothing on disk. |
| Contents | `SKILL.md`, `references/`, `scripts/` (cost, usage, settings, ping), `plugin.json` with `onboardingSkill`. | ZIP with one top-level folder: `SKILL.md`, `references/`, and the cost script. No ping script. |
| Setup | Onboarding skill after install, and the first-use check as a fallback. | First-use check. |
| Always-on | Setup writes the `AGENTS.md` block on yes. | Setup shows the block to paste. |
| Counter | Opt-in ping. | Agensi Creator Studio count. No client code. |
| Hooks | None. Hooks would block OpenAI directory submission and need trust. | None. |
| Network | One opt-in request per approved run. Otherwise none. | None. |

The one `SKILL.md` says: "If `scripts/ping.mjs` is present and the user opted in, run it once after the report." The Agensi ZIP leaves that file out, so the same text does nothing there. A test checks that the Agensi ZIP contains no network code.

Two things to settle before the Agensi upload: whether the listing may mention the public counter on livastar.observer (Agensi's terms forbid links to other sites in listing text), and the paid versus free choice for this skill.

---

## 10. Repo layout

```text
plugins/done-deal/
  .codex-plugin/plugin.json            public metadata, onboardingSkill
  skills/done-deal/
    SKILL.md                           the one skill
    references/
      verifier-brief.md                the five inputs and the verdict format
      rubric-checks.md                 how to check non-technical work
      estimating.md                    the estimate method and its limits
      prices.json                      dated per-model table: input, cached, output
    scripts/                           generated by npm run build, Node built-ins only
      cost.mjs                         tokens to dollars from prices.json
      usage.mjs                        read real token counts where available
      settings.mjs                     read and write the settings file
      ping.mjs                         opt-in counter ping (GitHub plugin only)
src/done-deal/                         TypeScript sources for the scripts
tests/done-deal/                       unit tests and fixtures
evals/done-deal/
  tasks/<id>/                          prompt, fixture, hidden criteria
  run.mjs  grade.mjs
  results/<date>/  results/history.md
docs/skill-visuals/done-deal/          SVG sources and README
assets/visuals/done-deal/              PNG and GIF exports
docs/done-deal/                        README for users, privacy note, eval report
docs/plans/2026-11-29-done-deal-plan.md
.agents/plugins/marketplace.json       second plugin entry added
```

Existing files that change: `.agents/plugins/marketplace.json`, `tests/validate-plugin-metadata.test.ts` (it hard-codes the first plugin today), `package.json` (scripts), `AGENTS.md` and `CONTRIBUTING.md` (A11), `README.md` (one section and the credit to tryhard), `docs/skill-visuals/skills.json`, `.github/workflows/` (price table age job).

---

## 11. Work packages

Each package owns its files, so agents can work in parallel without touching the same file. WP0 runs first. WP1, WP2, WP6 and WP7 can then run side by side. WP3 and WP4 need WP1 and WP2. WP5 needs WP1 to WP3.

| WP | Work | Owned files | Depends on | Hours |
| --- | --- | --- | --- | --- |
| WP0 | Spikes to close P4: goal start after an approval, goal usage including the verifier subagent, `onboardingSkill` pointing at the main skill, finding the session log, scripted approvals under `codex exec`, a 2-task cost pilot. Output: a short findings file. | `docs/done-deal/spike-findings.md` | none | 5 |
| WP1 | The skill text: `SKILL.md` and the three reference files. Includes the pause phrases and the same-context fallback. | `plugins/done-deal/skills/done-deal/SKILL.md`, `references/*.md` | WP0 | 10 |
| WP2 | Scripts and tests: cost, usage, settings, ping, price table, test-first. | `src/done-deal/**`, `tests/done-deal/**`, `references/prices.json`, generated `scripts/*.mjs` | WP0 | 10 |
| WP3 | GitHub plugin packaging: `plugin.json`, marketplace entry, metadata test update, onboarding. | `plugins/done-deal/.codex-plugin/plugin.json`, `.agents/plugins/marketplace.json`, `tests/validate-plugin-metadata.test.ts`, `package.json` | WP1, WP2 | 5 |
| WP4 | Agensi package and listing copy, plus the no-network test for the ZIP. | `scripts/package-done-deal.mjs`, `docs/done-deal/agensi-listing.md`, `tests/done-deal/agensi-package.test.ts` | WP1, WP2 | 4 |
| WP5 | Eval: 12 tasks with hidden criteria, runner, grader, baseline run, skill run, report. | `evals/done-deal/**`, `docs/done-deal/eval-report.md` | WP1 to WP3 | 16, plus run cost |
| WP6 | Visuals per D11, in three parts. 6a: designed animated explainers 1 to 5 as PNG and GIF, with the Agensi format test (PNG or GIF, at most 6, under 10 MB each, no SVG). 6b: one real recorded run, once the skill works. 6c: the proof chart from the eval results. | `docs/skill-visuals/done-deal/**`, `assets/visuals/done-deal/**`, `docs/skill-visuals/skills.json`, `tests/done-deal/visuals-format.test.ts` | 6a: WP0 for copy. 6b: WP1 to WP3. 6c: WP5. | 14 (6a 9, 6b 3, 6c 2) |
| WP7 | Docs and rules: user README, privacy note, repo README section, rule wording change (A11), price table age job. | `docs/done-deal/README.md`, `docs/done-deal/privacy.md`, `README.md`, `AGENTS.md`, `CONTRIBUTING.md`, `.github/workflows/price-table-age.yml` | none | 4 |
| WP8 | Counter endpoint and site number. Separate repo, separate PR. Only the contract in 7.2 is owned here. | none in this repo | A12 | 5, outside this plan |

Total in this repo: about 68 hours of agent and review work, plus the eval run cost. Two files are shared and are edited by one package only: `package.json` (WP3) and `skills.json` (WP6). Other packages send their lines to that owner.

Suggested PR order, one concern each: WP0 findings, WP7 rule wording, WP1 with WP2, WP3, WP4, WP6a explainers, WP5 harness, WP5 results, WP6b recorded run with WP6c proof chart.

---

## 12. Risks

| Risk | Effect | Answer |
| --- | --- | --- |
| Estimates are poor | Budgets too tight or far too loose, trust is lost | Label as rough. Measure estimate accuracy in the eval. Tune the method and the 2x multiplier from data. |
| The size check taxes every prompt | Always-on becomes a cost on small work | No tool calls in the size check. Gate threshold in 5.4. If it fails, switch the default to by-name only. |
| Goal cannot be started | No real counts and no hard cap | Rough counting with a clear label. Spend checks before every round stay in place. |
| Goal usage does not include the verifier subagent | Real spend above what is shown | WP0 tests it. If so, add the verifier's own reported use, or run the verifier inside the goal thread. |
| `create_goal` needs an explicit request | Codex refuses to start the goal | The approval card asks the user directly, so the yes is the explicit request. WP0 confirms. |
| Verifier is not truly isolated | Biased passes | Fixed five-input brief. Trap tasks in the eval measure false done. The same-context fallback is labelled and never called done. |
| User accepts weak criteria | A verified pass on a poor result | Criteria proposals must be checkable and cover the ask. The eval grades with hidden criteria, so weak proposals cost points and get noticed. |
| Price table goes stale or lacks the model | Wrong dollars | Table date on every line. Unknown model shows tokens only and says why. Monthly age check. |
| Plan users misread dollars as a bill | Confusion, complaints | "API list price equivalent" label (A10). |
| Counter ping blocked by the sandbox | Undercount | Accept it. Call the public number a floor. |
| Agensi rejects the listing | No Agensi channel | The Agensi copy has no network code. Ask Agensi before upload about mentioning the counter. |
| Always-on fights other skills | Double loops, annoyed users | It yields to skills called by name, never nests, and has three pause phrases (A8). |
| Eval is too small or the grader is biased | Weak proof | 72 runs, blind grading, 20 percent human check, losses published. |
| Eval costs more than expected | Budget surprise | 2-task pilot in WP0, then a spend cap (A14). |
| Name clash | Rename after launch | Check Agensi and GitHub before WP3. Rename is cheap before release. |
| Codex changes goals, plugins or onboarding | Breakage | Pin the tested Codex version in the docs. Rerun the WP0 spikes on each Codex minor release. |

---

## 13. Rollback

- **Before release:** every package is its own PR. Revert the PR.
- **GitHub plugin after release:** remove the `done-deal` entry from `marketplace.json`, or pin it back to the last good version. Existing users remove the always-on block with `done-deal uninstall` or by deleting two lines from `AGENTS.md`. The plugin has no hooks, so nothing else is left on the machine apart from one settings file.
- **Counter:** turn the endpoint off on the website. The ping fails silently, so no client change is needed. Remove `ping.mjs` in the next version.
- **Agensi:** unlist the skill or upload the previous ZIP. Nothing is installed on users' disks.
- **Rule wording (A11):** if the counter is dropped, restore the original sentences in `AGENTS.md` and `CONTRIBUTING.md`.
- **Context Compass itself** is untouched by this plan, so rolling back never affects the existing plugin or its paid listing.

---

## 14. Open decisions with recommendations

| Id | Open point | Recommendation | Maps to |
| --- | --- | --- | --- |
| P1 | Proof and eval design | 12 tasks x 3 runs, two arms, the metrics in 5.2 and the thresholds in 5.4. | A2, A3, A14 |
| P2 | Visuals | Settled as D11. No longer open. | D11 |
| P3 | Skill name | `done-deal`. | A1 |
| P4 | Codex facts still unverified | Close them in WP0 before any skill text is written. Listed below. | A5, A6 |
| P5 | Keeping the price table current | Dated JSON in the repo, monthly age check, date shown on every price. | A7 |
| P6 | Safety of always-on | Three pause phrases, yield to named skills, no nesting, cost note only in non-interactive runs. | A8, A13 |

### P4 in detail

| Fact | Status today | How WP0 closes it |
| --- | --- | --- |
| Token counts exposed to a skill | Verified in part. The goal tool text says it returns token use and remaining budget (`codex-rs/ext/goal/src/spec.rs`). Local session logs hold `token_count` events with input, cached, output and reasoning totals (codex-cli 0.171.0). | Start a goal with a budget, read the usage mid-run and at the end, compare with the session log. |
| Goal start from the approval card | Unverified. The tool says to create a goal only on explicit request and to set a budget only when one is requested. | Test that a yes on the card is accepted. |
| Verifier subagent tokens inside goal usage | Unverified | Run one round with a subagent check and compare totals. |
| `onboardingSkill` behaviour in the CLI | Documented, not tested. It runs when the user chooses setup after install, in a new conversation. | Install a stub plugin and run setup. Test pointing it at the main skill. |
| Finding the current session log from a script | Unverified | Look for a session id in the script's environment. If none, drop this path and use the blended price. |
| Scripts in a plugin get `PLUGIN_ROOT` and `PLUGIN_DATA` | Verified for hooks only | Print the environment from a skill-run script. |
| Goal mode commands and `max_goal_token_budget` | Verified by the research pass, not re-checked | Re-check on the pinned Codex version. |
| A disclosed counter passes Agensi review | Not needed now, since the Agensi copy has no ping | Ask Agensi only about mentioning the counter in the listing. |

---

## 15. Questions still for Stan

1. Is this skill free or paid on Agensi? The plan works for both. Paid changes the listing copy and how the proof chart is used.
2. Should the public counter on livastar.observer show GitHub uses and Agensi uses as one number or two?
3. Who checks the 20 percent of non-technical eval grades by hand: Stan, or someone else?
4. Is the default threshold of about 5,000 tokens a starting value that the eval may tune, or fixed?
