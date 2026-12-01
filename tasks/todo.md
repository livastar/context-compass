# Goal Budget Planner free beta

Codex users handing off a bug fix or source-based draft need to know what a second reviewer actually checked and what the extra review cost. Let users try that decision once without configuring every future prompt. The free beta should reveal which tasks people would use it for again and what would make a paid v2 worthwhile.

- [x] Read PRs #4 and #5, the two recorded pilot outcomes, the skill, helpers, gallery and listing. Keep the unmeasured beta scope, name, local helpers and MIT package.
- [x] Change the first explicit invocation from mandatory setup and a size gate to one approval card. Preserve the threshold for users who choose always-on. Try small, explicitly requested and unrelated prompts.
- [x] Keep an incomplete original request, a missing usage baseline or an unrelated active goal from yielding a misleading receipt. Exercise the verifier with an omitted deliverable and the usage CLI with synthetic unrelated history and verifier deltas.
- [x] Put one copyable first trial and an optional public feedback path at discovery and completion. Check the listing, ZIP and gallery for consistency. Track reported repeat-use cases and the requested change before choosing paid v2 features.
- [x] Run the repository check, skill validator, visual checks, ZIP integrity and isolated marketplace installation. Record results here.

## Review and results

- Changed the planner entrypoint and verifier, setup and estimate references, plugin discovery copy, first-run guide, Agensi listing, six existing gallery cards and their exports, and the usage helper with its CLI regression tests.
- A fresh agent given only the skill text and the guide’s customer-policy trial returned a single approval card with four checkable criteria, a rough 30,500-token estimate including the reviewer and a proposed 61,000-token budget. It waited before drafting. A separate fresh verifier returned FAIL for a missing escalation note although the customer reply met every listed criterion.
- The previous CLI returned lifetime session totals when no mark existed and failed on corrupt JSON. New CLI tests first reproduced both failures, then passed with unavailable usage. With a valid mark, the parent and verifier fixture reported exactly 85 new-work tokens after approval.
- The repository check, skill validator, six-skill visual check, Goal Budget Planner gallery tests and ZIP integrity check passed. The deterministic archive contains 10 files. A clean Codex CLI 0.171.0 home installed and enabled the candidate plugin. Its installed skill matched the source byte for byte.
- Routing review confirmed an ordinary subject-line edit skips all planner steps. For a known active-goal collision, the planner now stops before starting task work or a verifier and explains the shared accounting before the user chooses how to proceed. This case was checked against the instructions, without disturbing a live goal.
- Read voluntary GitHub and Agensi reports by task type, where people stopped, whether they would use it again and the change they want. Compare those reports with available Agensi views and uses. Look for repeated use cases before selecting paid v2 features. Count views, uses and reports separately. Current evidence does not establish demand, savings or improved quality.
- The static install guide works without automatic onboarding. Third-party onboarding in the interactive app and the larger comparative evaluation remain unverified. Marketplace review is handled by Agensi.
