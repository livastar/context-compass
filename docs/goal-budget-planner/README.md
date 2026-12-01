# Goal Budget Planner · free beta

Use this Codex skill when you need evidence before handing work to someone else. You approve the checks and budget together. A fresh agent runs the tests or compares the draft with your sources. You get a receipt showing what passed, what remains open, and the tokens spent.

In a checkout pilot, the tests could prove an empty cart totaled zero. They could not prove which currency a shopper saw. The verifier flagged the missing display evidence and the run stopped. That distinction matters when you're deciding whether to ship a fix.

![How Goal Budget Planner works](../../assets/goal-budget-planner/01-hero.png)

## Install

Run these commands in a terminal, then open a Codex chat.

```bash
codex plugin marketplace add livastar/context-compass
codex plugin add goal-budget-planner@livastar-context-tools
```

If you already use the default-branch marketplace, refresh it with `codex plugin marketplace upgrade livastar-context-tools`, then install the plugin. If you installed the PR preview, check the source with `codex plugin marketplace list`. To switch deliberately to the default branch, run `codex plugin marketplace remove livastar-context-tools` before the two commands above.

## Try it in one chat

Paste this into Codex. The example contains the customer message and the entire policy the verifier needs.

```text
$goal-budget-planner Use the full workflow for this small trial. Draft a reply to this customer: “My order is nine days late. Can I have my money back?”
Policy: For orders at least seven days late, support may refund the shipping fee. A full refund requires a confirmed lost parcel. This parcel is in transit.
Keep the reply under 80 words. Offer the shipping-fee refund, explain when a full refund is available, and ask whether to process the shipping-fee refund. Show me the checks and token budget before drafting.
```

Your first response should be one approval card. Check the criteria, the estimate (including the fresh agent), and the proposed budget. Reply `yes`, request a change, or stop there. A one-off trial uses the defaults. You only need settings if you want to change how future runs work.

After approval, the verifier can count the words, quote the offer and question, and compare the refund conditions with the policy above. On a coding task, give it the command or test fixture that can reproduce the problem. For example, ask it to fix an empty cart returning a negative total with a fixed discount, add a failing regression test first, and check the existing percentage-discount cases.

![An approval card from the checkout pilot](../../assets/goal-budget-planner/03-approval.png)

## Read the receipt

Each criterion has a verdict and evidence such as a test result, a word count, or a quote. A fresh verifier's pass ends the run. If it couldn't check a requirement, the receipt identifies the missing proof. If independent verification was unavailable, a same-context pass is marked unverified.

![A receipt from the checkout pilot](../../assets/goal-budget-planner/05-result.png)

**Tokens and price measure different things.** Goal tokens count new work toward the approved budget. The API list price equivalent includes cached input at its own rate and uses a dated local price table. On a ChatGPT plan the dollar figure is a size guide. Missing model prices yield tokens only. Missing run-level usage makes any price based on a goal total approximate.

**One step can overshoot.** The planner checks before starting work rounds and before verification. Codex can finish a step beyond the budget. A test goal used 1,715 of 1,500 tokens. The receipt identifies an overshoot and the planner asks before more work.

## What the pilot cost

One comparison used the same small checkout bug on Codex CLI 0.171.0 on macOS, with `gpt-6.2-astra` at medium effort. Figures use API list prices from November 30, 2026.

| Whole conversation | Result | Input (cached portion) | Output | Price equivalent |
| --- | --- | --- | --- | --- |
| Plain Codex | Fixed the bug. 5 of 5 tests passed. | 214,646 (190,208) | 402 | $0.29 |
| With the planner | Fixed the bug. A fresh agent verified 8 of 8 tests. | 731,965 (662,400) | 2,573 | $0.92 |

The approved work in the planner run used 36,461 of 66,000 goal tokens. The $0.92 covers the whole conversation, including planning. Starting a fresh verifier consumed roughly 29,000 new tokens on the test machine before it examined the work. On this easy fix both approaches succeeded. These observations establish neither expected savings nor a general quality gain. [Pilot methods and limits](spike-findings.md)

## Share one run

Would you use the planner on your next task? Tell us the kind of work you tried, why you'd use it again or skip it, and one thing you'd change. If you stopped at installation or the approval card, tell us where. There's no need to share a prompt, customer details, code, or a receipt. The free beta will inform what goes into the paid v2. The link opens an editable public issue draft that you choose whether to submit. [Share beta feedback on GitHub](https://github.com/livastar/context-compass/issues/new?title=Goal%20Budget%20Planner%20beta%20feedback&body=Task%20type%20%28please%20leave%20out%20private%20details%29%3A%0AWould%20you%20use%20it%20again%3F%20Why%3F%0AOne%20thing%20to%20change%3A)

## Settings, compatibility and privacy

- Call `$goal-budget-planner` for one task. Say “Set up Goal Budget Planner” to change the 5,000-token size threshold or enable always-on. A small prompt routed through always-on runs directly. An explicit request for the full check still gets an approval card.
- Always-on adds a marked block to your `AGENTS.md` with your approval. Say `budget skip` for one prompt, `budget off` for the session, or `budget uninstall` to remove that block. To uninstall the plugin itself, run `codex plugin remove goal-budget-planner@livastar-context-tools`.
- Codex goals and sub-agents support the full workflow. Node 22 or later runs the local helpers. Without the helpers, estimates are rough and the receipt uses tokens only. For an unattended full run, supply the agreed criteria and an explicit token budget in the prompt.
- The helpers read local Codex logs for token counts and model information, consult the local price table and may use your configured model as a fallback. They write a temporary usage mark for the run and store preferences in a local settings file when you set them. They make no network calls. There is no telemetry, and the skill never posts feedback for you.

## Build and gallery

```bash
npm run check
npm run package:goal-budget-planner
npm run build:goal-budget-planner-visuals
npm run export:goal-budget-planner-visuals
```

The Agensi package is written to `dist/agensi/goal-budget-planner.zip`. Gallery PNGs and GIFs live under `assets/goal-budget-planner/`. Images 3 and 5 use the observed checkout run. Image 4 illustrates a switch in approach. A monthly check opens an issue when the bundled price table exceeds 45 days of age.

The independent verification loop draws on Abhishek Barali's MIT-licensed work. [tryhard](https://github.com/AbhishekBarali/tryhard)
