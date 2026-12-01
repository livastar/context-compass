# Checking written work

Written work has no test suite, so each criterion is turned into a check with evidence.

| Kind of criterion | How the verifier decides | Evidence to quote |
| --- | --- | --- |
| Length ("under 180 words", "one page") | Count it with a command where possible (`wc -w`). | The count. |
| Facts and figures ("every figure matches the report") | Compare each figure with the source document. One mismatch fails. | The figure, and the source line or page. |
| Limits ("offers only what the policy allows") | List each offer or promise in the text and find it in the source. One that is not there fails. | The sentence, and the policy line. |
| Required content ("one clear next step with a date") | Find it. Missing, or more than asked, fails. | The sentence. |
| Arithmetic ("total cost adds up") | Recompute it. | The sum. |
| Tone and clarity ("no blame", "no unexplained jargon") | Look for a counter-example. One clear counter-example fails. | The phrase, or "none found after reading all of it". |
| Structure ("starts with the most important point") | Check the stated position. | The first sentence. |

Rules:

- Every verdict needs a quote or a number. "Reads well" is not evidence.
- A criterion that cannot be decided with evidence is a weak criterion. Fail it as "could not verify" so it gets rewritten with the user.
- Sources win. If the text and a supplied document disagree, the text is wrong.
- Do not grade on taste. Anything the criteria do not cover goes under GAPS.
