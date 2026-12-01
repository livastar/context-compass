# Estimating tokens

The estimate is rough. Say so every time it is shown. Its job is to set a sensible budget, not to predict the bill.

## What is counted

Budget tokens are **new work**: input the model has not seen before in this session, plus output. This is what a Codex goal counts. Cached input (the session context that is re-sent on every step) is not part of it, but it is part of the price.

## Method

Estimate = reading + writing + tool output + checks, times expected rounds.

| Part | Rule of thumb |
| --- | --- |
| Reading | About 1 token per 4 characters of every file or document you must open. A 400-line source file is about 4,000 tokens. |
| Writing | The length of what you will produce, times 2 for drafts and edits. |
| Tool output | About 500 tokens per command you expect to run. More for long test logs. |
| Fresh check | `verifierOverheadTokens` from settings (default 30,000) for each check. A new agent loads the whole base context before it reads anything. |
| Rounds | Multiply work and checks by 1.5 unless the task is plainly one step. |

Budget = estimate times `budgetMultiplier` (default 2), rounded up to a thousand. Use `cost.mjs --estimate` for the figures.

## Size check for the gate

For the always-on threshold use only reading, writing and tool output. Leave the check out, or every prompt would land above the threshold. Do it in your head, with no tool calls.

## What was measured

One machine, Codex 0.171.0, 2026-11-30, one run each. These are single observations.

| Run | New work tokens |
| --- | --- |
| A fresh verifier before it reads anything | about 29,000 |
| Small bug fix with a new test, no skill | about 25,000, most of it the first load of the session context |
| Short customer email from two source files, no skill | about 31,000, same reason |

So on a small task the fresh check can cost as much as the task. Show this overhead when the user requests a small trial or asks whether to lower the threshold. They decide whether a second check is worth it.

## Limits

- The base context depends on the user's plugins and MCP servers. Update `verifierOverheadTokens` from real runs.
- Reasoning tokens are hard to predict and can dominate at high effort settings.
- Prices use the first rate tier in the table. Long-context and fast tiers cost more and are not modelled.
