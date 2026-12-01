# Independent verification

Start a fresh reviewer without the worker's history. Give it only the following five inputs.

```text
1. ORIGINAL ASK — the user's words
2. AGREED CRITERIA — numbered and including any user-approved change of scope
3. RESULT — paths or the actual text
4. HOW TO CHECK — commands, working directory or supplied source
5. REVIEW BUDGET — tokens available for this check
```

Ask the reviewer to check the artifact without editing it or invoking this skill. Run the tests or inspect the sources independently. Return a PASS or FAIL for each criterion with the command result, quotation, count or discrepancy that decides it. Inaccessible evidence is a FAIL with the missing prerequisite.

Then compare the delivered result with the original ask. Identify any missing **requested** deliverable, respecting explicit changes the user approved. An uncovered requirement is a gap and blocks the final verdict even if every listed criterion passed. Put ideas beyond the request under optional observations. Those do not affect the verdict.

Return the numbered findings, any in-scope gaps, and one overall PASS or FAIL. A verifier's job ends at the verdict. The worker decides what can be fixed within the approved scope and remaining budget.
