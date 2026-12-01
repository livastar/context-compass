---
name: goal-budget-planner
description: Agree on a token budget and a definition of done before a Codex task, then get an independent check and a spend receipt. Use when someone asks to budget a task, requests this workflow by name, or has enabled it for larger prompts.
---

# Goal Budget Planner · free beta

Help the user decide whether an independent check is worth its cost on this task. Agree on the evidence and budget up front. Stop at the first verified pass.

## Choose the path

- **Named trial.** “$goal-budget-planner” or “budget this task” requests the full workflow, even on a small example. Use the defaults on a first run. Offer configuration only when asked. If called with no task, ask what the user wants checked.
- **Always-on.** When the user has enabled the planner, estimate the work from the prompt before opening files. Below their threshold (default 5,000 new tokens, excluding the verifier), do the task directly and append a one-line rough size estimate. Otherwise use the approval card. Ordinary requests outside this mode proceed normally.
- **Controls.** `budget skip` skips this prompt. `budget off` pauses this session. For setup or `budget uninstall`, follow [setup and removal](references/setup.md). A named specialist skill leads its own job. Never invoke the planner inside its verifier.
- **Unattended.** A prompt can supply the task, accepted criteria, an explicit token budget and authorization to execute and check it. Use those terms directly. If a necessary approval is missing on an explicit planner request, return the proposed card and leave the work pending. For incidental always-on use, follow the original task normally.

Run Node helpers relative to **this skill folder**, even when the working directory is elsewhere. `node scripts/settings.mjs get` reads preferences. If only the skill text is available, use defaults in the conversation. The examples below show the script paths relative to this file.

## One approval card

Turn the original ask into observable criteria (usually 3–7). Name an available command, artifact or source that decides each one. Include every requested deliverable. When evidence for a requirement is missing, show the limitation and ask for the source or an explicit scope change. Use the criteria the user already supplied.

Estimate reading, edits, tool output and the number of checks. Include the verifier once per planned round (default 30,000 new tokens per check, adjustable). One historical run used about 29,000 just to start a verifier. Calculate the estimate and suggested budget with `node scripts/cost.mjs --estimate <tokens> --multiplier <factor>` (default 2). Retain a budget the user specified. See [estimating](references/estimating.md) when a breakdown is needed.

Show one compact card: **what will pass**, **how you will check it**, **rough estimate including the fresh check**, and **token budget to approve**. Show a meaningful alternative if cost or risk would change the user's choice. If the estimate exceeds their budget, offer a narrower check or stop. Quote dollars only when model and table support them, as a dated, approximate API list price equivalent. An individual step can exceed its estimate and the budget.

End with “Approve this goal and its token budget, edit the criteria, or stop.” One approval covers the stated criteria, work, budget and fresh verification. A request to preview the card ends here. Start only after approval, including explicit approval already given for these terms.

## Work and check

1. Start a Codex goal with the approved objective and `token_budget` if available. Track whether **this run successfully created that goal**. Only then read its remaining tokens and complete it. If a different goal is active, stop before task work or spawning a reviewer. Explain that this chat's work could count against that goal. Give the user the approved card to reuse in a fresh chat, or let them explicitly choose shared chat accounting and a separate rough estimate. Never read or complete the unrelated goal on the planner's behalf. If goal tools are unavailable, track this run and its reviewer with a rough count and disclose that on the receipt. Run `node scripts/usage.mjs --mark` at the start of approved work if available. Remember whether this invocation returned `marked: true`.
2. Before each work round and each verification, check remaining budget against the estimated cost, reserving room for the check and receipt (about 3%). Stop if the next step cannot fit or a completed step overshot. Show what passed, what remains, spend and the estimated cost to continue. Only an explicit user-approved extension can fund further work. Respect host limits even after approval.
3. For independent verification, start a read-only reviewer with fresh context (`spawn_agent` with `fork_turns: "none"` in Codex). Send exactly the original ask, the agreed criteria including any explicit scope changes, the result itself or its paths, how to check it, and the reviewer's budget. Keep the worker's reasoning and verdict out of the brief. The reviewer independently runs tests or compares the output to the supplied sources, gives evidence for every criterion, and flags omitted deliverables. See the [verifier brief](references/verifier-brief.md) and [checks for written work](references/rubric-checks.md) when available.
4. A fresh pass requires evidence for every agreed criterion and every in-scope deliverable. If evidence is inaccessible, name it. A clear omission from the original ask blocks completion unless the user explicitly removed it from scope. On failure, target the failed criterion and recheck if budget permits. Stop and ask after two attempts at the same criterion using different approaches. If no independent agent is available, apply the same checks yourself and identify the same-context review.

## Receipt

Use **done, verified** only after a fresh pass. Use **unverified pass** for a same-context pass and **stopped, not done** for missing work, inaccessible proof, an unaffordable next step, or a failing check. Report each criterion and its deciding evidence, any gaps, number of rounds, and the check type. Explain any overshoot, including one on a successful last step.

- For a verified pass, complete only the goal this run created. Use its returned final token total against the approved budget. Otherwise use the latest owned-goal reading, or label estimated work a rough count when no goal was created.
- If this run's mark succeeded, run `node scripts/usage.mjs --report`. For a valid run-scoped split, price it with `node scripts/cost.mjs --input <input> --cached <cached> --output <output>`. The budget counts new work. The session split also counts cached input. If multiple models contributed, identify a single-model estimate as approximate.
- If the split is unavailable but the owned-goal total is known, `node scripts/cost.mjs --total <tokens>` gives an approximate equivalent. Otherwise show available tokens and the reason price is unknown. Always identify the price-table date when quoting dollars. With text-only delivery, use rough figures where measurement is unavailable.
- Once after the first full receipt in a conversation (including a stopped run), offer an optional feedback link or an Agensi review. Ask what kind of task they tried, whether they would use it again, and the one thing they would change. Let them choose what to share. Never attach prompts, files, receipts or logs or submit feedback automatically. [Share public beta feedback](https://github.com/livastar/context-compass/issues/new?title=Goal%20Budget%20Planner%20beta%20feedback&body=Task%20type%20%28please%20leave%20out%20private%20details%29%3A%0AWould%20you%20use%20it%20again%3F%20Why%3F%0AOne%20thing%20to%20change%3A)

In plan mode, deliver the card and wait for permission to execute outside plan mode. This beta has no measured savings or quality improvement.
