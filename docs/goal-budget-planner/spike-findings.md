# Goal Budget Planner: Codex spike findings

Date: 2026-11-30. Codex: codex-cli 0.171.0, macOS, `codex exec --json`, sandbox `workspace-write`, reasoning effort low (spikes) and medium (pilot). One machine, one account, one run per question. Treat every number as a single observation, not an average.

## Answers

| Question | Result | Evidence |
| --- | --- | --- |
| Can a prompt start a goal with a token budget? | Yes. `create_goal` accepted `token_budget` when the user asked for it in the prompt. `get_goal` and `update_goal` return `tokensUsed`, `tokenBudget` and `remainingTokens`. | Spike 1: budget 60,000, final `tokensUsed` 1,378. |
| Does Codex stop a run at the budget? | **No, not inside a turn.** A goal with a budget of 1,500 finished at 1,715 tokens and was marked complete. Nothing interrupted the work. | Spike 3. The goals table has a `budget_limited` status, so Codex may block a later continuation, but that was not observed. |
| What does the goal count? | New work only. The goal showed 1,378 tokens while the session log showed 184,192 total, of which 158,848 were cached input. Goal tokens are close to uncached input plus output since the goal started. | Spike 1 session log `token_count` event. |
| Is a fresh-context check possible on default settings? | Yes. `spawn_agent` with `fork_turns: "none"` started a verifier with no history. On a clean `CODEX_HOME`, `multi_agent` is on by default. `multi_agent_v2` is off. | Spike 2, and `codex features list` with an empty home. |
| Are the verifier's tokens in the goal's count? | Yes. Goal usage went from 264 to 30,344 across one verifier run. | Spike 2, readings A and B. |
| What does a fresh check cost? | About 29,000 goal tokens on this machine before it reads anything. That is the base context a new agent loads. It depends on installed plugins and MCP servers, so it differs per user. | Verifier session log: 58,622 input, 29,184 cached. |
| Can a script find the session log? | Yes. Shell commands see `CODEX_THREAD_ID`. The log is `~/.codex/sessions/YYYY/MM/DD/rollout-*-<thread id>.jsonl`. A sub-agent has its own log with `parent_thread_id` in it. | Spike 1 env output, spike 2 files. |
| Do skill scripts get `PLUGIN_ROOT` or `PLUGIN_DATA`? | Not seen in a plain `codex exec` shell. Not tested from an installed plugin. | Spike 1 env output. |
| `onboardingSkill` | OpenAI's own plugin sets it at `extensions["com.openai"].onboardingSkill` with a path to a `SKILL.md`. Whether Codex honours it for a third-party plugin, or when it points at the main skill, is **not verified**. It needs the interactive app. | `openai-developers` 1.3.16 manifest in the local plugin cache. |
| Approvals under `codex exec` | Nobody can answer a question in a non-interactive run. A budget can still be given inside the prompt. | Spikes 1 to 3 ran with the budget stated in the prompt. |

## Cost pilot, plain Codex, no skill

| Task | Input | Cached input | Output | Uncached input plus output | Result |
| --- | --- | --- | --- | --- | --- |
| T1 checkout bug fix (tiny fixture, 4 tests) | 214,646 | 190,208 | 402 | 24,840 | Fixed, added a test, 5 of 5 tests pass |
| N1 reply to a late-order complaint | 89,945 | 59,648 | 253 | 30,550 | Reply written inside the refund policy |

Both tasks were easy and plain Codex got them right. They say nothing about whether the skill improves results.

## What this changes in the design

1. **The budget is a checked limit, not a hard stop.** The skill reads `get_goal` before every round and before every check, and does not start a step it cannot afford. One step can still run past the limit. The receipt must say so when it happens. No copy may say "hard cap" or "enforced by Codex".
2. **Two token figures exist.** Goal tokens (new work) are what the budget counts. Billed tokens include cached input and are much larger. The receipt shows goal tokens against the budget, and prices the run from the session log split.
3. **The fresh check has a fixed cost** of roughly one base context. Estimates include it, the approval card names it, and the settings file keeps the last measured value.
4. **`usage.mjs` reads the session logs** found through `CODEX_THREAD_ID`, including sub-agent logs. When the variable or the log is missing it falls back to a rough count and says so.
5. **Onboarding stays a fallback.** The manifest sets `onboardingSkill`, and the skill also runs setup on first use, because the manifest path is unverified.

## Not tested

- A goal started from an installed skill inside the interactive app.
- What Codex does on the next turn after a goal passes its budget.
- Behaviour when another goal is already active on the thread.
- Any Codex version other than 0.171.0.
