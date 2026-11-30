# Setup questions

Ask these once, on first use. Keep it short. Save with `node scripts/settings.mjs set key=value` and always include `setupDone=true`.

```text
Goal Budget Planner setup. Two quick questions.

1. Run on every prompt?
   I size each prompt. Small ones just run, with a one-line note. Larger ones get the
   full flow: agreed criteria, a budget you approve, a fresh check, a receipt.
   (yes / no, call me by name only)

2. Where is the line between small and large?
   Default: about 5,000 estimated tokens. (keep / set a number)

You can pause me any time: "budget skip" for one prompt, "budget off" for this session.
```

- Answer 1 yes: `alwaysOn=true`, then offer the two `AGENTS.md` lines from the main skill file. Write them only after a second yes.
- Answer 1 no: `alwaysOn=false`. The skill then runs only when called by name.
- Answer 2: `thresholdTokens=<number>`.

Say once, after setup: each fresh check costs about one base context (about 30,000 tokens on a typical setup with several plugins), so the full flow is not worth it for small tasks. That is what the threshold is for.

No usage data is collected and nothing is sent anywhere.
