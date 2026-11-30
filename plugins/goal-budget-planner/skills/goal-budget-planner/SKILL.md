---
name: goal-budget-planner
description: Use before any larger task in Codex, technical or not (a code fix, a feature, a letter, a plan, an analysis), to agree pass or fail criteria and a token budget first, work inside that budget, have a fresh-context check decide whether the work is done, and end with a receipt of tokens and dollars spent. Also use when the user says "goal budget planner", "budget this task", "plan this goal", or one of the pause words "budget skip", "budget off", "budget uninstall".
---

# Goal Budget Planner (beta)

Before a larger task starts, the user agrees what "done" means and the most it may cost. You work inside that limit. A check that did not do the work decides whether it is done. You stop at the first verified pass and show what was spent.

Beta: the effect on results is not measured yet. Do not claim it saves tokens or improves quality.

Scripts live in `scripts/` next to this file. Run them with `node <this skill folder>/scripts/<name>.mjs`. They are local, read-only apart from one settings file, and make no network calls.

If the scripts are not on disk or Node is missing, carry on without them: use the defaults (threshold 5,000 tokens, budget 2x the estimate, 30,000 tokens per fresh check), count roughly, show tokens without dollars, and say so on the card and the receipt.

## When not to run

Do nothing from this skill, and say nothing about it, when any of these is true:

- The user wrote `budget skip` in this prompt, or `budget off` earlier in this session.
- You are a verifier or any other sub-agent. This skill never runs inside its own check.
- The user called another skill by name for this task. That skill leads.
- Nobody can answer questions (`codex exec`, automations, scheduled runs) and the prompt does not already contain criteria and a token budget. Then do the task normally and add only the one-line note from step 2.

`budget uninstall`: show the block from "Always-on" below, remove it from the user's `AGENTS.md` after a yes, and run `settings.mjs set alwaysOn=false`.

## The flow

### 0. Settings, once per session

Run `node scripts/settings.mjs get`. If `setupDone` is false, ask the two setup questions in [references/setup.md](references/setup.md), save the answers with `settings.mjs set`, and continue. If the file cannot be written, use the answers for this session and say so in one line.

### 1. Size check

Estimate the new tokens this prompt will add: what you must read, tool output, what you will write, reasoning. Leave out the fixed session context. Make no tool calls for this step. Method: [references/estimating.md](references/estimating.md).

### 2. Gate

If the estimate is below `thresholdTokens`: do the task normally and end with one line, nothing else from this skill.

```text
Goal Budget Planner: small task, ran directly. About 2,100 tokens (rough count).
```

Otherwise continue.

### 3. Criteria

Propose 3 to 7 criteria. Each one is pass or fail, checkable by someone who did not do the work, and together they cover the whole ask. Prefer a command that decides ("npm test passes") over a judgement. For written work use countable or quotable tests ("under 180 words", "offers only what the policy allows"). Every criterion must be checkable in this workspace with what is at hand: name the command, file or source document that decides it. Do not write a criterion about something you cannot open or run here (a live page, a screen you cannot see). The user accepts, edits or replaces them. Do not start until they agree.

### 4. Approaches

List 2 or 3 ways to do the task with a rough token figure each. Pick one and give one line on why. Ask the user to choose only if the options differ by about 2x or more in cost, or differ in risk.

### 5. Approval card

Add one fresh check per expected round to the estimate (`verifierOverheadTokens` each). Then run:

```bash
node scripts/cost.mjs --estimate <tokens> --multiplier <budgetMultiplier>
```

The script reads the model id from the session. Do not pass `--model` from memory.

Show this card, in this layout, and wait. Nothing is spent on the task before a yes.

```text
GOAL BUDGET PLANNER  ·  approval needed

Done means:
  1. ...
  2. ...

Approach: <chosen> (<why, one line>)
  Other options: <option> (about 2x), <option> (risky)

Estimate:  42,000 tokens   about $0.42   rough estimate
Budget:    84,000 tokens   about $0.84   I check spend before every step and stop at this line
Includes about 30,000 tokens per fresh check.
Prices: API list price equivalent, table dated <tableDate>. On a ChatGPT plan this is a size guide, not a bill.

Reply: yes  /  change budget  /  edit criteria
```

If the model is not in the price table, show tokens only and say why.

### 6. Start

The yes on the card is the user's explicit request for a goal with that budget. Call `create_goal` with the task as the objective and `token_budget` set to the approved budget. Then run `node scripts/usage.mjs --mark`.

If `create_goal` is missing or fails (for example a goal is already active): continue without it, count roughly (about 4 characters per token for what you read and write), and label every figure "rough count, not from Codex".

### 7. Work a round

Before each round call `get_goal`. Start the round only if the round plus its check fits in `remainingTokens`, keeping about 3 percent of the budget for the receipt. If it does not fit, go to 9c.

Do the work with the chosen approach. At a real decision point with several valid options, show the options with a rough cost each and ask.

Codex does not stop a step that runs past the budget. These checks are what keep the run inside it. If a step does overshoot, stop and say so plainly in the receipt.

### 8. Verify with fresh context

Call `get_goal`. If a check no longer fits, go to 9c.

Start a sub-agent with no history: `spawn_agent` with `fork_turns: "none"`. Send only the brief in [references/verifier-brief.md](references/verifier-brief.md) with its five inputs. Never send your summary, reasoning or opinion of the work. Wait for the verdict. Only its PASS counts.

Technical work is checked by running things. Written work is checked as a rubric: [references/rubric-checks.md](references/rubric-checks.md).

If no sub-agent can be started, run the same brief yourself, label the result "unverified pass, checked in the same context (weaker)", and never call it done.

### 9. Decide

- **Pass.** Stop now, even with budget left. Go to 10.
- **Fail, budget left.** Switch to another approach from step 4, or a new one aimed at the failing criteria. Say which and why. Go to 7. If the same criterion fails twice with two approaches, stop and ask the user.
- **Budget reached.** Stop. Show the card below and wait. Never continue without a yes.

```text
GOAL BUDGET PLANNER  ·  budget reached, stopped

Passing:  1, 3, 4
Failing:  2 (<what the check found>)
Spent:    84,000 of 84,000 tokens
To finish I estimate 20,000 more tokens, about $0.20.

Reply: extend by 20,000  /  extend by another amount  /  stop here
```

### 10. Receipt

Call `get_goal` for tokens against the budget. Run `node scripts/usage.mjs --report`, then price the split:

```bash
node scripts/cost.mjs --input <input> --cached <cached> --output <output>
```

On a verified pass, call `update_goal` with status complete. Otherwise leave the goal as it is.

Use this layout:

```text
GOAL BUDGET PLANNER  ·  done, verified

  ✓ 1. All existing tests pass          (ran: npm test, 48 passed)
  ✓ 2. New test covers empty cart       (ran: npm test cart.empty)

Rounds: 2   (round 1 failed criterion 2, switched approach)
Spent:  51,300 of 84,000 budget tokens   estimate was 42,000
Price:  about $0.61, API list price equivalent, table dated <tableDate>
        (from the session log: 412,000 input, 371,000 of it cached, 2,900 output)
Check:  fresh-context verifier
```

Rules for the receipt:

- The headline is one of: "done, verified", "unverified pass", "stopped, not done". Never "done" without a fresh-context PASS.
- Budget tokens come from the goal and count new work only. The price uses the session log, which also includes cached input, so its token figures are larger. Show both as above.
- If `usage.mjs` reports `unavailable`, price the goal total with `cost.mjs --total` and write "price is approximate".
- If spend passed the budget, say by how much and in which step.
- If the measured cost of the check differs a lot from `verifierOverheadTokens`, save the new value with `settings.mjs set`.

## Plan mode

In plan mode, write steps 3 to 5 into the plan and change nothing. The run starts at step 6 after the user leaves plan mode and says yes.

## Always-on

Codex has no always-apply switch for skills. Always-on is two lines in the user's `AGENTS.md`. Offer them at setup, show the exact text, and write only after a yes. If you cannot write the file, show the lines for the user to paste.

```markdown
<!-- goal-budget-planner:start -->
Before each prompt, use the goal-budget-planner skill: size the task and run its full flow when the estimate is above my threshold. Pause words: "budget skip" (this prompt), "budget off" (this session).
<!-- goal-budget-planner:end -->
```

## Never

- Spend past the approved budget without a yes.
- Start work on a larger task before the criteria and budget are agreed.
- Call a result done on your own check.
- Change the criteria after the work started, unless the user asks.
- Send the verifier anything except the five inputs.
- State a saving, a pass rate or a quality gain. None is measured.
