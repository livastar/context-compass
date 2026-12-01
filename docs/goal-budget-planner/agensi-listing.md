# Goal Budget Planner · Agensi listing draft

| Listing field | Value |
| --- | --- |
| Title | Goal Budget Planner |
| Price | Free beta |
| Category | Productivity |
| Tags | Codex, code review, verification, token budget, writing |
| ZIP | `dist/agensi/goal-budget-planner.zip` |
| Logo | `assets/goal-budget-planner/logo-512.png` |
| Gallery | `01-hero.png` through `06-flow.png` in `assets/goal-budget-planner/`. Matching GIFs are available. |

## Summary

Agree on what “done” means for a Codex task, approve a token budget, and get an independent check with evidence for each requirement.

## Description

When a checkout fix is ready to ship or a customer reply is ready to send, what would make you trust it? Goal Budget Planner puts those checks and the estimated cost on one approval card. You can edit the criteria, approve the work, or stop there.

After approval, a fresh Codex agent tests the result. For code, it runs the agreed checks. For writing, it compares the result with your source and quotes the evidence. The receipt shows what passed, what couldn't be verified, and how many tokens the work used.

In one checkout run, the verifier could test the empty-cart total but couldn't inspect the currency shown to the shopper. The run stopped with that evidence still missing. A separate run verified all eight tests and used 36,461 of 66,000 approved goal tokens.

## Try it

```text
$goal-budget-planner Use the full workflow for a small trial. Reply to a customer whose order is nine days late. Our policy allows a shipping-fee refund after seven days and a full refund only for a confirmed lost parcel. This parcel is in transit. In under 80 words, offer the shipping-fee refund, explain the full-refund condition, and ask whether to process the shipping-fee refund. Show me the approval card first.
```

Call the skill for this task alone. Settings are optional. If you approve the card, the verifier can check the policy, count the words, and quote the offer.

## Cost and compatibility

The beta is free to install. Codex usage still applies. In a one-run comparison on a small fix, plain Codex and the planner both solved it. Whole-conversation API list price equivalents were about $0.29 and $0.92 respectively. A fresh verifier loaded roughly 29,000 tokens of context on that machine. These figures are observations from the pilot. The effect on quality and cost across tasks remains unmeasured.

The planner checks spend between steps. A step can overshoot the token budget, which the receipt reports. Dollar figures, when available, use dated API list prices. On a ChatGPT plan they serve as a size guide.

Tested on Codex CLI 0.171.0 on macOS. Goals and sub-agents support the full workflow. If a fresh verifier is unavailable, the receipt labels a self-check unverified. Local helpers require Node 22 or later. If your Agensi client supplies only the skill text, you can still try the prompt above in Codex. The planner uses its built-in defaults and labels rough token counts. Dollar figures require the bundled helpers and a known model price.

## Privacy and feedback

The bundled helpers use local Codex logs, a local price table and a temporary usage mark. Optional setup stores preferences locally and can add an always-on instruction with your approval. The skill has no telemetry and never submits a review for you.

Your experience with the free beta will shape the paid v2. After one task, leave a review here on Agensi. What kind of work did you try? Would you use it again? What would you change first? Please keep private inputs out of the review.

## Before upload

- [ ] Confirm the name is available and the price is set to free.
- [ ] Build the ZIP with `npm run package:goal-budget-planner`.
- [ ] Upload the ZIP, logo and six stills. Check the public page and any animated gallery slots after publication.
