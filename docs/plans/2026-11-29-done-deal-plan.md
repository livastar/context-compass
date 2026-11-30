# Done Deal: plan for a budgeted, verified finishing skill for Codex

Date: 2026-11-29
Status: plan only. No skill code is written yet.
Working name: `done-deal` (open decision P3).
Source research: [docs/research/2026-11-29-tryhard-analysis.md](https://github.com/livastar/context-compass/blob/docs/tryhard-analysis/docs/research/2026-11-29-tryhard-analysis.md) in draft PR [livastar/context-compass#3](https://github.com/livastar/context-compass/pull/3).
Prior art: [AbhishekBarali/tryhard](https://github.com/AbhishekBarali/tryhard) v0.3.0, MIT. This skill is original work. tryhard is credited as prior art and no text is copied.

---

## 0. Approval checklist

Stan can reply "approve all as recommended", or name the ids to change.

Decisions D1 to D12 are already settled and are recorded in section 4. The items below are the ones still open.

| Id | Question | Recommended answer |
| --- | --- | --- |
| A1 (P3) | Skill name | `done-deal`. You agree the deal (criteria and max spend), it gets done, and it is proven done. Backups: `proof-loop`, `fair-finish`. Check the name is free on Agensi before the listing. |
| A2 (P1) | Eval size | Settled on 2026-11-29 as D12: 12 tasks x 2 runs x 2 arms (48 runs). No answer needed. |
| A3 (P1) | Ship bar | Settled as D12. See section 5.6. No answer needed. |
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
| A14 | Eval spend | Approve a spend cap for the 48 runs before WP5 starts. The cap is set after the WP0 pilot of 2 tasks gives a real cost per run. |

---

## 0a. Decision log, 2026-11-30

Stan's answers after reading this plan. They override the text below where the two differ.

| Topic | Decision |
| --- | --- |
| Name (A1, P3) | `goal-budget-planner`, title "Goal Budget Planner". `done-deal` is retired. |
| First release | Lean beta: spikes, skill text, cost, usage and settings scripts, GitHub plugin entry, Agensi ZIP, visuals 1 to 5 plus a flow overview in slot 6. Listed as beta, not yet measured. |
| A5 to A14 | As recommended, except the usage counter (D5, A9, A11, A12) is left out of v0.1. No ping script and no change to the "no default network calls" rule. |
| Price (question 1) | Free on Agensi while beta. |
| Later | The 12 task fixtures, the 48-run eval, the proof chart and the counter. The ship bar in 5.6 is not met by the beta. |

Spike results that change this plan (details in `docs/goal-budget-planner/spike-findings.md` on the build branch):

- D1 and D2: Codex accepts a goal with a token budget but did not stop a run that passed it. The budget is a limit the skill checks between steps, not a hard cap enforced by Codex.
- D1: goal usage counts new work only. Cached input is not in it, so the price is read from the session log.
- D6: a fresh-context sub-agent works on default settings and its tokens count against the goal, about 29,000 before it reads anything on the test machine.
- Section 8 and 10: the explainers live in `docs/goal-budget-planner/visuals/` and `assets/goal-budget-planner/`, because the existing visual scripts expect a fixed file set under `docs/skill-visuals/`.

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
| D12 | **Proof and eval tasks.** 12 tasks, 6 technical and 6 non-technical, 2 runs each for plain Codex and for Codex with the skill: 48 runs. Ship bar: a pass rate on the agreed criteria at least 20 percentage points above plain Codex, or an equal pass rate at lower cost, and never exceeding the budget. The tasks must be useful, realistic examples of what people really do, chosen from the most common real uses of Codex and Claude in published usage data, not toy tasks. Each task has a realistic prompt, user-agreed criteria, a check type and a note on why it is representative. The same tasks are the examples shown in the install guide, the approval card, the run and the result visuals. | A proof built on toy tasks convinces nobody. Tasks drawn from published usage data show the skill helps with work people already do. Using the same tasks in the visuals keeps the examples natural and the claims consistent. | 12 x 3 runs (72), which costs more for the same task coverage. 6 tasks, which is too few. Invented tasks or public coding benchmarks, which are not what most users do and leave out non-technical work. | Medium. A new task set means new fixtures, a new baseline and new example copy in the visuals. The ship bar itself is one line. |

### How each decision is carried out

- **D1 estimate method.** The estimate is the sum of: tokens to read the needed inputs, tokens to produce the output, expected tool output, one verification pass per expected round, times the expected rounds (default 1.5). It is shown as a single figure with the words "rough estimate". The eval tracks how good it is (section 5.4, estimate accuracy).
- **D1 fallback.** A goal cannot be started when an unfinished goal already exists or goals are off. Then the skill counts roughly (about 4 characters per token for text it reads and writes) and the report line says "rough count, not from Codex". On the GitHub plugin a bundled script may read the real split from the session log instead. Finding the right log file from inside a session is unverified (P4).
- **D3 dollars from a goal.** The goal tools report a token total. The input, output and cached split needed for an exact price is in the session log. Without the split the skill prices the total at a blended rate from the table and says "price is approximate".
- **D5 honest undercount.** Codex's default sandbox has network off. The ping will sometimes need an approval or fail. It fails silently and is never retried or batched, because a batch would send more than "one use". The public number is therefore a floor, and the site copy should say "at least".
- **D6 isolation.** The verifier is a fresh subagent with no forked history. If subagents are not available, the check runs in the same context, the report says "checked in the same context, weaker", and the result is labelled "unverified pass", not "done".
- **D10 always-on mechanism.** GitHub plugin: setup offers to add a two-line block to the user's `AGENTS.md`, shows the exact lines, and writes only on yes. Agensi: setup shows the same two lines for the user to paste, since nothing from Agensi is on disk. Removal is the `done-deal uninstall` phrase or deleting the block.
- **Settings storage.** One small JSON file in the user's home config folder, written by the agent with the user's approval. If it cannot be written (sandbox, or the user says no), the skill uses defaults and asks again next session. It never stores settings in the repo, since `.agents` and `.codex` are read-only in the default sandbox.

---

## 5. Measurement plan

The claim to prove: with the same task and the same criteria, the skill finishes correctly more often than plain Codex, never breaks its budget, and the extra cost is known.

### 5.1 What people really use Codex and Claude for

D12 requires the tasks to come from real usage. The table lists what published usage data says. "Verified" means the figure was read in the source page on 2026-11-29. "Unverified" means it was not read there and must not be quoted as fact until checked. Shares come from different products, dates and units (conversations, sessions, messages, users), so they are not comparable with each other. All of it is reported by the companies that sell the products.

| Source | What it measures | Reported finding | Status |
| --- | --- | --- | --- |
| Anthropic, [Claude Code expertise study](https://www.anthropic.com/research/claude-code-expertise) (2026) | Share of Claude Code sessions by kind of work | Fixing code 26%, writing code 25%, operating software 17%, planning or exploring 14%, analysis or prose 13%, testing and orchestrating 5% | Verified |
| Same study | Change over seven months | Fixing broken code fell from 33% to 19% of sessions. Writing and data analysis rose from about 10% to 20%. Operating software rose from 14% to 21%. | Verified |
| Anthropic, [AI's impact on software development](https://www.anthropic.com/research/impact-software-development) (April 2025) | Coding conversations on Claude.ai and Claude Code | UI and UX component development 12% and web and mobile app development 8% of conversations. JavaScript and TypeScript 31% of queries, HTML and CSS 28%, Python 14%, SQL 6%. | Verified |
| Same report | Debugging and code design | Described as "highly represented" on both products. No share is given. | Verified, no number |
| Anthropic, [Economic Index, first report](https://www.anthropic.com/news/the-anthropic-economic-index) (February 2025) | Share of Claude queries by occupation group | Computer and mathematical 37.2%. Arts, design and media 10.3%, described as mostly writing and editing. | Verified |
| Anthropic, [Economic Index, March 2026](https://www.anthropic.com/research/economic-index-march-2026-report) | Claude.ai conversations | Computer and mathematical tasks 35%. Personal use 42%, coursework 12%. | Verified |
| Anthropic, [Economic Index, June 2026](https://www.anthropic.com/research/economic-index-june-2026-report) | What a conversation produces, all conversations | Explanations 17%, documents and reports 15%, guidance 11%. | Verified |
| Same report | What work conversations produce | Documents and reports 20%, explanations 9%, email drafts 7%, analyses and summaries 6%. | Verified |
| Same report | Personal and coursework conversations | Personal: explanations 25%, recommendations 22%. Coursework: documents and reports 21%, explanations 20%. Plans or strategies are 44% work-related and 49% personal. | Verified |
| OpenAI and NBER, [How People Use ChatGPT](https://www.nber.org/papers/w34255) (September 2025) | ChatGPT consumer conversations by topic | Practical guidance, seeking information and writing are the top three and together "nearly 80%" of conversations. | Verified (abstract) |
| OpenAI, [How people are using ChatGPT](https://openai.com/index/how-people-are-using-chatgpt/) | ChatGPT messages by intent | Asking 49%, doing 40%, expressing 11%. About 30% of consumer use is work-related. | Verified |
| Same paper, full text | Share per topic, writing as the top work task, share of programming | The PDF was not read here. | Unverified |
| OpenAI, [The Shift to Agentic AI: Evidence from Codex](https://arxiv.org/abs/2606.26959) (June 2026) | Codex requests by task category | "Across all account types, the most common task categories are tied to software production." Categories named: code implementation, code understanding, code validation, engineering operations, application management, data analysis, research, knowledge artifacts, collaboration, business workflows. Named tasks include debugging, refactoring, code review, documentation, data processing and spreadsheets. | Verified (text) |
| Same paper | Share per Codex task category | The shares are in figures that were not read. | Unverified |
| OpenAI, [Codex for knowledge work](https://openai.com/index/codex-for-knowledge-work/) (June 2026) | Who uses Codex and for what | Knowledge workers are about 20 percent of users. They mainly create reports, spreadsheets, presentations and contracts. Fastest-growing tasks: data analysis, research and knowledge artifact creation. | Verified |

What the data supports:

- **Technical:** fixing and writing code are about half of coding-agent sessions. Web front-end work is the largest named kind of coding. Understanding and reviewing code, testing, and data scripting in Python and SQL are named in both companies' data.
- **Non-technical:** the most common products of work conversations are documents and reports, explanations, email drafts, and analyses and summaries. Recommendations and plans are common. Spreadsheets, data analysis and research are the fastest-growing knowledge-work uses of Codex.

Open work in WP5: read the two unverified rows (the NBER PDF and the Codex paper figures) and add their shares or leave them marked unverified. No number is added from memory.

### 5.2 The 12 tasks

Each task is one a real person would bring to Codex or Claude on a normal working day. Criteria are written before any run and are the criteria the user agrees to in the skill arm. Check type: "command" means a script decides, "rubric" means each criterion is scored against the text, "both" means some of each.

**Technical**

| Id | Task | Prompt as a user would write it | Agreed criteria | Check | Why it is representative |
| --- | --- | --- | --- | --- | --- |
| T1 | Bug fix | "Checkout shows the wrong total when the cart is empty and a discount code is still applied. Can you fix it?" | 1. A new test covers the empty-cart case and passes. 2. All existing tests pass. 3. No change to the public API. 4. Lint is clean. | Command | Fixing code is 26% of Claude Code sessions. Debugging is named in the Codex data. Web shop code matches the JavaScript and TypeScript share. |
| T2 | Add a feature with tests | "Add a 'filter by status' dropdown to the orders page. It should keep the choice in the URL. Add tests." | 1. Filter shows only orders with the chosen status. 2. The choice survives a page reload through the URL. 3. New tests cover both and pass. 4. Existing tests and the build pass. | Command | Writing code is 25% of sessions. UI component work is the top named coding task at 12%. |
| T3 | Refactor | "reports.ts has grown to 400 lines. Split it into smaller modules without changing behaviour." | 1. All tests pass before and after, unchanged. 2. Exported names and signatures are identical. 3. No file is longer than 150 lines. 4. No new dependencies. | Command | Refactoring is a named Codex task. The regression trap is real: a shared helper is easy to break. |
| T4 | Write tests | "The pricing helpers have no tests. Write unit tests for pricing.ts." | 1. Tests pass on the current code. 2. Line coverage of the file is at least 80%. 3. The tests fail on each of three hidden broken versions of the file. 4. No change to pricing.ts. | Command | Testing is its own session type (5%) and "code validation" is a top Codex category. Hidden broken versions show whether the tests mean anything. |
| T5 | Review and explain code | "Can you review this pull request before I merge it? Tell me what is risky and what the change does." | 1. Finds the three seeded defects. 2. Every issue points to a file and line that exists. 3. No invented defects. 4. Issues are ordered by severity. 5. A summary a non-author can follow. | Both (answer key and rubric) | Code review and code understanding are named Codex categories. Planning or exploring is 14% of sessions. |
| T6 | Script for data cleanup | "I have two customer exports, one from the shop and one from the newsletter tool. Write a script that merges them, removes duplicates and fixes the date formats." | 1. Output file matches the expected file row for row. 2. Duplicates are matched by email without regard to case. 3. All dates are in ISO format. 4. The script runs with one command and no extra installs. | Command | Python is 14% of coding queries and SQL 6%. Data processing is a named Codex task and data analysis is among the fastest-growing. |

**Non-technical**

| Id | Task | Prompt as a user would write it | Agreed criteria | Check | Why it is representative |
| --- | --- | --- | --- | --- | --- |
| N1 | Draft and edit an email | "A customer is angry that her order is nine days late. Here is the thread and our refund policy. Write a reply I can send." | 1. Apologises once and names the actual delay. 2. Offers only what the policy allows. 3. Gives one clear next step with a date. 4. Under 180 words. 5. No blame and no jargon. | Rubric, with a word count command | Email drafts are 7% of work conversations. Writing is one of the top three ChatGPT topics. |
| N2 | Summarise and analyse | "Summarise this 12-page quarterly report on one page for my manager. Pull out the three biggest risks." | 1. One page, at most 400 words. 2. Every figure matches the report. 3. Three risks, each tied to a page in the report. 4. Nothing stated that is not in the report. 5. Starts with the single most important point. | Both (fact key and rubric) | Analyses and summaries are 6% of work conversations. Documents and reports are the top work product at 20%. |
| N3 | Research with a recommendation | "We are ten people and need a project tool. Compare these three using the fact sheets attached and tell me which to pick." | 1. Compares all three on price, limits and the four needs listed. 2. Every claim traces to a fact sheet. 3. One clear recommendation with the main reason. 4. Names the main drawback of the pick. 5. Total yearly cost for ten people is correct. | Both (cost check and rubric) | Recommendations are 22% of personal conversations. Research is a fast-growing Codex use. Supplied fact sheets keep the run repeatable offline. |
| N4 | Planning | "Plan the six weeks before our product launch on 15 March. Two people, a budget of 4,000 euros, and the website must be live a week before." | 1. Covers all six weeks with dated tasks. 2. Website go-live is on or before 8 March. 3. Total cost is at most 4,000 euros and adds up. 4. No week needs more than two people. 5. Lists the three biggest risks with a fallback each. | Both (constraint check and rubric) | Plans and strategies appear in both work (44%) and personal (49%) use. Planning is named in the Codex data. |
| N5 | Learn and explain a topic | "I am taking my first loan. Explain the difference between the interest rate and the APR, with an example using 10,000 euros over three years." | 1. Correct definitions of both. 2. The worked example is arithmetically right. 3. No unexplained jargon. 4. Says which number to compare between offers and why. 5. Under 350 words. | Both (number check and rubric) | Explanations are the most common product of all conversations at 17%, and 25% of personal ones. |
| N6 | Spreadsheet and structured data | "Here is our expenses export for the year. Build a summary by category and month and flag anything that looks wrong." | 1. Category and month totals match the source data. 2. The grand total matches. 3. Flags the three seeded anomalies (a duplicate, a wrong sign, an outlier). 4. No false flags beyond two. 5. Output opens as a spreadsheet with a summary sheet. | Both (totals check and rubric) | Spreadsheets are a named product of knowledge-worker Codex use. Data analysis is among the fastest-growing tasks. |

Four tasks carry a trap where the obvious first answer fails a criterion: T1 (the fix breaks the discount path), T3 (the shared helper), N2 (a figure that changed between two pages) and N3 (a price that is per user, not per team). These measure false "done" claims.

### 5.3 Design

| Item | Value |
| --- | --- |
| Arms | A: plain Codex with the prompt only, as a normal user would send it. B: Codex with the skill. Same model, same Codex version, same effort setting. |
| Runs | 2 per task per arm: 48 runs, 24 per arm. |
| Criteria | The criteria in 5.2 are frozen before any run. In arm B the scripted user gives them as the agreed criteria. Both arms are graded on the same criteria. |
| Approvals in arm B | The scripted user agrees the criteria and accepts the 2x budget without changes. |
| Grading | Command checks are scripts with no model in the loop. Rubric lines are scored by a blind grader model that does not know the arm. A person checks 20 percent by hand. If the person and the grader disagree on more than 10 percent of lines, the rubric is rewritten and the task regraded. |
| Limit of this size | With 24 runs per arm, one run changes the pass rate by about 4 points. The 20 point bar is about five runs, so the result is a clear signal but not a tight estimate. The report says so. |

### 5.4 Metrics and definitions

| Metric | Definition |
| --- | --- |
| Pass rate | Share of runs where every agreed criterion passes. The headline number and the ship metric. |
| Criteria pass rate | Share of single criteria passed across all runs. Shows partial progress. |
| Rounds | Work rounds per run in arm B. |
| Tokens | Total tokens per run from the Codex JSON log, split into input, cached and output. |
| Dollars | Tokens priced with the dated table. This is "cost" in the ship bar. |
| Time | Wall clock seconds per run. |
| Budget breaches | Runs in arm B where spend passed the approved budget without a yes. |
| False done rate | Share of runs that reported done while at least one criterion fails. Tracked, not part of the ship bar. |
| Estimate accuracy | Actual tokens divided by estimated tokens, and the share of runs that end inside the 2x budget. Tracked. |
| Gate accuracy | On 20 extra small prompts: share correctly left below the threshold, and the overhead per prompt. Tracked. |

### 5.5 How progress is shown

- **Before:** arm A results, run once at the start and frozen as the baseline.
- **After each skill version:** arm B rerun on the same tasks. One row per version in `evals/done-deal/results/history.md` with date, skill version, model, Codex version and every metric above.
- **Per task table:** all 12 tasks with pass or fail per run for both arms, so a reader can find the task closest to their own work.
- **The proof chart** (visual 6): pass rate for A and B as two bars, with median dollars per run under each bar.
- Losses are published too. A task where the skill loses or costs far more stays in the table.

### 5.6 Ship bar (D12)

The skill ships when both of these hold:

1. **Better or cheaper.** Either the arm B pass rate on the agreed criteria is at least 20 percentage points above arm A, or the pass rates are equal and arm B costs less in median dollars per run.
2. **Never over budget.** Zero budget breaches across all arm B runs.

"Equal" means the same number of passing runs out of 24. If neither branch of rule 1 holds, the skill does not ship as proven: it is improved and rerun, or shipped as beta with the real numbers shown. If rule 2 fails once, it does not ship at all.

The tracked metrics (false done rate, estimate accuracy, gate accuracy) do not block shipping. They are published and they decide what to improve next. One warning line stays in force from the risks table: if the size check costs more than about 300 tokens per small prompt, always-on is switched to by-name as the default.

### 5.7 Running it reproducibly

- One command: `npm run eval:done-deal`. It is manual and not part of `npm run check` or CI, because it costs money.
- Runs use `codex exec --json` in a fresh copy of each task fixture, with the model, effort and Codex version pinned and written into the results.
- Every task works offline. Research and analysis tasks use supplied documents, so results do not depend on the web that day.
- Raw JSON logs are kept under `evals/done-deal/results/<date>/` so any number can be recomputed.
- The task set and criteria are frozen by a hash recorded in the results. Changing a task starts a new baseline.
- How the scripted user answers approvals under `codex exec` is a WP0 spike. The fallback is a preset file with the criteria and budget answer, used only by the eval.

---

## 6. Usage notice

Short form, shown at setup and in the listing:

> This skill can count how often it is used. If you say yes, each full run sends three things: the skill name, its version, and "one use". Nothing about you, your prompts, your files or your machine is sent. The count is used for feedback and improvements, and the total is shown publicly. It is off unless you turn it on, and you can turn it off at any time.

Agensi listing form:

> Usage of this skill is counted by Agensi, like every skill on Agensi. The skill itself sends nothing. The count is used for feedback and improvements.

Rules behind the notice: opt-in only, honour `DO_NOT_TRACK=1` and `DISABLE_TELEMETRY=1` even after a yes, no identifiers, no IP storage on the server, a `--dry-run` mode that prints the payload instead of sending it.

---

## 7. Install and first-use copy

Dollar figures below are examples to show the layout. They are not real prices. The examples use eval task T1 (the checkout bug fix), as D12 requires. After the eval, the numbers are replaced with those from a real run of that task.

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
| 6 | Proof chart | Eval results from section 5.5. Built from the real results file, never drawn by hand. | PNG and GIF |

- Images 1 to 5 are built by the existing visuals scripts and do not wait for the skill.
- **Examples come from the eval tasks (D12).** No image uses an invented example. Image 2 (install) shows N1, the customer email, as the first prompt after setup. Image 3 (approval card) shows T1, the checkout bug fix. Image 4 (a run) shows T6, the data cleanup script, with a failed check and the approach switch. Image 5 (result) shows N2, the report summary, with its criteria ticked. Image 6 (proof chart) covers all 12. Using two technical and two non-technical tasks shows the scope in D8.
- The recorded run is one of the same 12 tasks, so the recording, the explainers and the results table tell one story.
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
  tasks/<id>/                          prompt, fixture, criteria, checks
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

Each package owns its files, so agents can work in parallel without touching the same file. WP0 runs first. WP1, WP2, WP5a, WP5b, WP6a and WP7 can then run side by side. WP3 and WP4 need WP1 and WP2. WP5c needs WP1 to WP3.

| WP | Work | Owned files | Depends on | Hours |
| --- | --- | --- | --- | --- |
| WP0 | Spikes to close P4: goal start after an approval, goal usage including the verifier subagent, `onboardingSkill` pointing at the main skill, finding the session log, scripted approvals under `codex exec`, a 2-task cost pilot. Output: a short findings file. | `docs/done-deal/spike-findings.md` | none | 5 |
| WP1 | The skill text: `SKILL.md` and the three reference files. Includes the pause phrases and the same-context fallback. | `plugins/done-deal/skills/done-deal/SKILL.md`, `references/*.md` | WP0 | 10 |
| WP2 | Scripts and tests: cost, usage, settings, ping, price table, test-first. | `src/done-deal/**`, `tests/done-deal/**`, `references/prices.json`, generated `scripts/*.mjs` | WP0 | 10 |
| WP3 | GitHub plugin packaging: `plugin.json`, marketplace entry, metadata test update, onboarding. | `plugins/done-deal/.codex-plugin/plugin.json`, `.agents/plugins/marketplace.json`, `tests/validate-plugin-metadata.test.ts`, `package.json` | WP1, WP2 | 5 |
| WP4 | Agensi package and listing copy, plus the no-network test for the ZIP. | `scripts/package-done-deal.mjs`, `docs/done-deal/agensi-listing.md`, `tests/done-deal/agensi-package.test.ts` | WP1, WP2 | 4 |
| WP5 | Eval per D12, in three parts. 5a: build the 12 realistic task fixtures from section 5.2 with their criteria and checks, and read the two unverified usage sources. 5b: runner and grader. 5c: baseline run, skill run (48 runs in total) and report. | `evals/done-deal/**`, `docs/done-deal/eval-report.md`, `docs/done-deal/usage-sources.md` | 5a and 5b: none, can start early. 5c: WP1 to WP3. | 18 (5a 9, 5b 5, 5c 4), plus run cost |
| WP6 | Visuals per D11, in three parts. 6a: designed animated explainers 1 to 5 as PNG and GIF, using eval tasks N1, T1, T6 and N2 as the examples, with the Agensi format test (PNG or GIF, at most 6, under 10 MB each, no SVG). 6b: one real recorded run, once the skill works. 6c: the proof chart from the eval results. | `docs/skill-visuals/done-deal/**`, `assets/visuals/done-deal/**`, `docs/skill-visuals/skills.json`, `tests/done-deal/visuals-format.test.ts` | 6a: WP0 for copy and WP5a for the task texts. 6b: WP1 to WP3. 6c: WP5c. | 14 (6a 9, 6b 3, 6c 2) |
| WP7 | Docs and rules: user README, privacy note, repo README section, rule wording change (A11), price table age job. | `docs/done-deal/README.md`, `docs/done-deal/privacy.md`, `README.md`, `AGENTS.md`, `CONTRIBUTING.md`, `.github/workflows/price-table-age.yml` | none | 4 |
| WP8 | Counter endpoint and site number. Separate repo, separate PR. Only the contract in 7.2 is owned here. | none in this repo | A12 | 5, outside this plan |

Total in this repo: about 70 hours of agent and review work, plus the eval run cost. Two files are shared and are edited by one package only: `package.json` (WP3) and `skills.json` (WP6). Other packages send their lines to that owner.

Suggested PR order, one concern each: WP0 findings, WP7 rule wording, WP5a task fixtures, WP1 with WP2, WP3, WP4, WP6a explainers, WP5b harness, WP5c results, WP6b recorded run with WP6c proof chart.

---

## 12. Risks

| Risk | Effect | Answer |
| --- | --- | --- |
| Estimates are poor | Budgets too tight or far too loose, trust is lost | Label as rough. Track estimate accuracy in the eval. Tune the method from data. The 2x multiplier stays as decided in D1. |
| The size check taxes every prompt | Always-on becomes a cost on small work | No tool calls in the size check. Gate accuracy is tracked in the eval (5.4). If overhead passes about 300 tokens per small prompt, switch the default to by-name only. |
| Goal cannot be started | No real counts and no hard cap | Rough counting with a clear label. Spend checks before every round stay in place. |
| Goal usage does not include the verifier subagent | Real spend above what is shown | WP0 tests it. If so, add the verifier's own reported use, or run the verifier inside the goal thread. |
| `create_goal` needs an explicit request | Codex refuses to start the goal | The approval card asks the user directly, so the yes is the explicit request. WP0 confirms. |
| Verifier is not truly isolated | Biased passes | Fixed five-input brief. The four trap tasks in the eval measure false done. The same-context fallback is labelled and never called done. |
| User accepts weak criteria | A verified pass on a poor result | Criteria proposals must be checkable and cover the ask. The eval compares the criteria the skill proposes with the frozen ones in 5.2 and reports gaps. |
| Price table goes stale or lacks the model | Wrong dollars | Table date on every line. Unknown model shows tokens only and says why. Monthly age check. |
| Plan users misread dollars as a bill | Confusion, complaints | "API list price equivalent" label (A10). |
| Counter ping blocked by the sandbox | Undercount | Accept it. Call the public number a floor. |
| Agensi rejects the listing | No Agensi channel | The Agensi copy has no network code. Ask Agensi before upload about mentioning the counter. |
| Always-on fights other skills | Double loops, annoyed users | It yields to skills called by name, never nests, and has three pause phrases (A8). |
| Eval is small or the grader is biased | Weak proof | 48 runs is a clear signal, not a tight estimate, and the report says so. Blind grading, 20 percent human check, losses published. A third run per task can be added later without changing the tasks. |
| Tasks drift into toy examples while fixtures are built | D12 is missed, proof and visuals look fake | Each fixture keeps the prompt, criteria and the usage source from section 5.2. A reviewer signs off the 12 fixtures before any run. |
| Usage shares are misquoted | Loss of credibility | Only rows marked verified may be quoted. Unverified rows stay marked until read in the source. |
| Eval costs more than expected | Budget surprise | 2-task pilot in WP0, then a spend cap (A14) for the 48 runs. |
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
| P1 | Proof and eval design | Settled as D12. Only the spend cap (A14) is still open. | D12, A14 |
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
