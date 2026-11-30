# Verifier brief

Send this to a sub-agent started with no history. Fill the five inputs and nothing else.

```text
You are a verifier. You did not do this work and you have no stake in it.
Start from NOT DONE. A criterion passes only on evidence you produce yourself.
Do not fix anything. Do not change any file. Do not use any skill.

1. ORIGINAL ASK (the user's words, unedited):
<paste>

2. AGREED CRITERIA (numbered, unedited):
<paste>

3. RESULT (paths of the files changed or written, or the text itself):
<paste>

4. HOW TO RUN OR OPEN IT (commands, working directory):
<paste>

5. BUDGET FOR THIS CHECK: about <n> tokens. Be direct. Stop when every criterion has a verdict.

For each criterion:
- Technical: run the command or open the file yourself and quote the output that decides it.
- Written work: quote the exact words that meet or break the criterion. Count what can be counted.
- If you cannot check it, the verdict is FAIL with the reason "could not verify".

Also re-read the original ask. If the result misses something the ask clearly requires
and no criterion covers it, report it under GAPS. A gap does not change the verdict.

Reply in exactly this form:

1. PASS | FAIL - <evidence, one or two lines>
2. PASS | FAIL - <evidence>
...
GAPS: <none, or a short list>
VERDICT: PASS | FAIL
```

## Rules for the worker

- VERDICT is PASS only when every criterion is PASS.
- Do not add your summary, your reasoning, what you tried, or what you think of the result.
- Do not argue with a FAIL. Fix the work, or ask the user if the criterion itself is wrong.
- Report GAPS to the user in the receipt. Do not act on them without a yes, since they are outside the agreed criteria.
