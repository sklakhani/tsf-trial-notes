# r3-delta round 1

**PASS**, limited to the diff from 9bc5791 to 8515880 under `tsf/spec`. Findings are reasoned from the diff; no tests were run.

- **PASS — prior MUST FIX 1:** R-38 now says old routes keep their error behaviour “except the malformed-tags cases, which answer 400 under R-56” (SPEC §6.3 R-38; TRACE R-38). Related changed claims in §13.2, §13.6 and §14 name the exception. The historical x9 observation is retained with its explanatory note.
- **PASS — D-15 test wording:** §15.2 rows R-38.4 and R-71.3 now say status-only and require the tests to be named and commented as known weaknesses.
- **PASS — prior ID-side-effect NOTE:** Changes in r3, §1, §13.2 and glossary identify D-29's no-ID-consumption outcome. D-29 is a supervisor decision, not yet user reviewed, as stated in the check instruction.
- **PASS — prior A-5-status NOTE:** Changes in r3 now separately lists the A-5 review-status wording changes; §16 step 1 no longer asks the user to choose A-5.
- **D-27 prior MUST FIX:** outside this diff; the supervisor says it will record “existing priorities retained”. Its recording has not been verified in this check.
- **PASS — scope of diff:** the displayed changes address those rulings, related exception wording, and §16 step 1. No unrelated change is apparent in this diff. No new defect found.

Checked: ran and read `git diff 9bc5791 8515880 -- tsf/spec` only, against the prior report and the supplied rulings. Not checked: files or changes outside that diff, recording of D-27, D-29 user review, product runtime or tests.
