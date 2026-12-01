# Configure or remove always-on

One-off trials use the defaults. If the user asks for setup, show the current settings and ask whether they want the planner for every prompt over an estimated size, or only when requested. The default threshold for always-on is 5,000 new work tokens before verification. An explicitly requested run can be smaller.

For always-on, show this block and the target `AGENTS.md` before writing. A project file applies to that project. A user-level file applies more broadly. Write the block once only where the user chooses.

```markdown
<!-- goal-budget-planner:start -->
Before each prompt, use the goal-budget-planner skill to size the task. Use its approval card when the estimate reaches my threshold. “budget skip” pauses it for this prompt. “budget off” pauses it for this session.
<!-- goal-budget-planner:end -->
```

Save confirmed settings with `node scripts/settings.mjs set setupDone=true alwaysOn=true thresholdTokens=<number>` relative to the installed skill. If the user wants by-name only, set `alwaysOn=false` and offer to remove any existing marked block. If the skill is delivered as text or settings cannot be written, apply the user's preferences in the current conversation and tell them which settings were saved.

On `budget uninstall`, show any matching block and its path. On confirmation, remove only that block and save `alwaysOn=false`. To remove the plugin itself use the Codex plugin manager.
