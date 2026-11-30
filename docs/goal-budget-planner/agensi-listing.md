# Agensi listing draft: Goal Budget Planner

Status: draft. Nothing has been uploaded. Upload file: `dist/agensi/goal-budget-planner.zip` (run `npm run package:goal-budget-planner`).

| Field | Value |
| --- | --- |
| Title | Goal Budget Planner (beta) |
| Price | Free |
| Category | Productivity |
| Tags | codex, goals, budget, verification, planning |
| Logo | `assets/goal-budget-planner/logo-512.png` |
| Screenshots | `01-hero.png` to `06-flow.png` in `assets/goal-budget-planner/`. Use the `.gif` of the same name where an animated slot is wanted. |

## Summary (one line)

Agree pass or fail criteria and a token budget before a larger Codex task, then let a fresh check decide when it is done.

## Description

Before Codex starts a larger task, Goal Budget Planner asks you to agree two things: what "done" means, as 3 to 7 pass or fail criteria, and the most the task may cost, as a token budget with an API list price equivalent.

Codex then works as a goal with that budget. The skill reads the spend before every step and stops to ask when the budget is reached. After each round a new agent with no memory of the work tests every criterion. Code is checked by running things. Written work is checked against the criteria with quoted evidence. Only that agent's pass counts as done. You get a receipt with the evidence, the tokens and the price.

It works for code and for written work: a bug fix, a feature, an email, a summary, a plan.

This is a beta. Its effect on results has not been measured, and it adds cost. In one test on a small bug fix the full flow cost about three times a plain run, and the plain run was also correct. Use it where a wrong "done" is expensive, and keep small tasks under the threshold.

## What it does not do

- It does not guarantee correct work. A pass is only as good as the criteria you agree.
- It is not a hard cap. Codex does not stop in the middle of a step. The skill checks spend between steps and reports any overshoot.
- It does not save tokens on small tasks.
- It collects no usage data and makes no network calls.

## Compatibility

Tested on Codex CLI 0.171.0 on macOS. Needs Codex goals and sub-agents for the full flow. Without sub-agents the check runs in the same context and the result is labelled "unverified pass". The bundled scripts need Node 22 or later. Without them the skill shows tokens only, with no dollar figures.

## Permissions

Reads: your Codex session log (token totals and model id only), the bundled price table. Writes: one settings file in your config folder, and two lines in your `AGENTS.md` if you say yes to always-on.

## FAQ

**Is the budget enforced?** The skill reads the goal's spend before every step and stops at the budget. Codex itself did not stop a test goal that ran past its budget, so one step can overshoot. The receipt says so when it happens.

**Why is the dollar figure larger than I expect?** It is an API list price equivalent and includes cached input. On a ChatGPT plan it is a size guide, not a bill.

**Can I use it only sometimes?** Yes. Answer "by name only" at setup, or say `budget skip` or `budget off`.

**Does it produce a file?** No. The criteria, the approval card and the receipt are chat text.

## Before upload

- [ ] Confirm the name is free on Agensi.
- [ ] Upload the ZIP, logo and six stills, then check the public page in a fresh load.
- [ ] Check that GIFs stay animated in the gallery.
- [ ] Record the listing URL here.
