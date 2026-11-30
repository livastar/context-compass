# Goal Budget Planner (beta)

A Codex skill. Before a larger task starts, you agree what "done" means and the most it may cost. Codex works inside that limit. A fresh check that did not do the work decides whether it is done. You get a receipt.

**Status: beta. Its effect on results has not been measured.** It adds cost. See "What it costs" below before you turn it on for everything.

![Agree, work inside the budget, checked fresh](../../assets/goal-budget-planner/01-hero.png)

## What you get

- **A finish line you own.** 3 to 7 pass or fail criteria that you accept or edit before work starts.
- **A budget you approve.** A rough token estimate, a budget of twice that, and an API list price equivalent for both.
- **Spend checks.** The run is a Codex goal with your budget. The skill reads the spend before every step and stops to ask when the budget is reached.
- **A second opinion that counts.** A new agent with no memory of the work tests each criterion. Code is checked by running things. Written work is checked against the criteria with quoted evidence.
- **A receipt.** Each criterion with its evidence, rounds, tokens against the budget, and the price.
- **Small prompts stay small.** Below your threshold the prompt just runs, with a one-line note.

## Install

GitHub plugin for Codex:

```bash
codex plugin marketplace add livastar/context-compass
codex plugin add goal-budget-planner@livastar-context-tools
```

Then say "Set up Goal Budget Planner", or just call it by name on a task. It asks two questions once:

1. Run on every prompt, or only when called by name?
2. Where is the line between small and large? Default: about 5,000 estimated tokens.

"Every prompt" needs two lines in your `AGENTS.md`, because Codex has no always-apply switch for skills. The skill shows the lines and writes them only after a yes.

![Install in three steps](../../assets/goal-budget-planner/02-install.png)

## Pause or remove

| Say | Effect |
| --- | --- |
| `budget skip` | Skips the skill for this prompt. |
| `budget off` | Skips it for this session. |
| `budget uninstall` | Removes the two always-on lines after a yes. |

Remove the plugin with `codex plugin remove goal-budget-planner`. The only file left is `~/.config/goal-budget-planner/settings.json`.

## One run

![Approval card](../../assets/goal-budget-planner/03-approval.png)

![The receipt](../../assets/goal-budget-planner/05-result.png)

![How one run goes](../../assets/goal-budget-planner/06-flow.png)

## What it costs

Measured once each on 2026-11-30, codex-cli 0.171.0, `gpt-6.2-astra`, medium effort, one small bug fix (an empty-cart total with a discount code, 4 existing tests). Prices are API list price equivalents from the table dated 2026-11-30.

| Run | Result | Input tokens | Of which cached | Output | Price |
| --- | --- | --- | --- | --- | --- |
| Plain Codex | Fixed, 5 of 5 tests pass | 214,646 | 190,208 | 402 | about $0.29 |
| With the skill, whole conversation | Fixed, 8 of 8 tests pass, verified by a fresh agent | 731,965 | 662,400 | 2,573 | about $0.92 |

So on a small, easy task the full flow cost about three times as much and plain Codex was also right. That is two runs, not a study. The reasons are structural:

- A fresh check loads the whole base context of a new agent. Here that was about 29,000 new tokens before it read anything.
- Agreeing criteria and a budget takes two extra turns.

Use the full flow where a wrong "done" is expensive. Leave small tasks under the threshold.

In the first real run the fresh check refused to pass a criterion it could not test in the workspace ("shows zero in the cart's currency"), and the skill reported "stopped, not done" instead of "done". The skill text now asks for criteria that can be checked with what is at hand.

## Limits

- **Not a hard cap.** Codex did not stop a test goal that ran past its token budget (1,715 of 1,500). The skill's own checks between steps keep a run inside the budget. One step can overshoot, and the receipt says so when it does.
- **Two token figures.** The budget counts new work, as Codex goals do. The price also includes cached input, so the session totals are much larger.
- **The estimate is rough.** It is there to set a sensible budget.
- **Dollars are a size guide.** On a ChatGPT plan you do not pay per token. Models missing from the price table show tokens only.
- **A pass is only as good as the criteria.** Weak criteria give a verified pass on a weak result.
- **No fresh agent, no "done".** If Codex cannot start a sub-agent, the check runs in the same context and the result is labelled "unverified pass".
- **Non-interactive runs.** Under `codex exec` nobody can approve a budget, so the skill only adds the one-line note unless the prompt already contains criteria and a budget.
- **Tested on one Codex version** (0.171.0, macOS). See [spike-findings.md](spike-findings.md) for what was and was not verified, including the unverified `onboardingSkill` manifest entry.

## Privacy

Everything runs on your machine. No hooks. No network calls. No usage data is collected or sent. The scripts read token totals and the model id from your local Codex session log, read the price table, and write one settings file in your config folder.

## How it is built

| Path | What |
| --- | --- |
| `plugins/goal-budget-planner/skills/goal-budget-planner/SKILL.md` | The skill. |
| `.../references/` | Setup questions, verifier brief, rubric checks, estimating method, `prices.json`. |
| `.../scripts/*.mjs` | Generated by `npm run build` from `src/goal-budget-planner/*.ts`. Node built-ins only. |
| `docs/goal-budget-planner/visuals/` | `spec.json` and the six SVG sources. |
| `assets/goal-budget-planner/` | Upload-ready PNG and GIF exports. |

```bash
npm run check                                # typecheck, lint, build, tests, metadata
npm run package:goal-budget-planner          # dist/agensi/goal-budget-planner.zip
npm run build:goal-budget-planner-visuals    # SVG from spec.json
npm run export:goal-budget-planner-visuals   # PNG and GIF, needs Google Chrome
```

Update `references/prices.json` from the source page named in the file and change its date. A monthly job opens an issue when the table is older than 45 days.

## Visuals for the listing

Six gallery stills (1280 x 720 PNG), each with an animated GIF of the same card, plus `logo-512.png`. All are under 1 MB.

| Slot | File | Shows | Figures |
| --- | --- | --- | --- |
| 1 | `01-hero` | The promise and the three parts | none |
| 2 | `02-install` | Install commands and the two setup questions | none |
| 3 | `03-approval` | The approval card | from one real run |
| 4 | `04-run` | A failed check, an approach switch, a pass | illustration, example figures |
| 5 | `05-result` | The receipt | from one real run |
| 6 | `06-flow` | The whole flow and what it does not do | none |

Slot 6 will be replaced by a chart of measured results once an eval has run. No recorded screen capture exists yet.

## Credit

The idea of a loop that keeps going until an independent check passes follows [tryhard](https://github.com/AbhishekBarali/tryhard) by Abhishek Barali (MIT). This skill is separate work and copies no text from it. What differs: you own the criteria, the cost is estimated and limited up front, the approach changes after a failed round, and written work is in scope.
