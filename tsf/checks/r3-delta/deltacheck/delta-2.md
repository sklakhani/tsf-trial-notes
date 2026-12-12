# r3-delta round 2

**PASS.** Reasoned from the requested diff; no tests run.

- SPEC §6.3 R-38.4 now states “For that 400 answer, only the status is asserted, never its body” and the follow-up listing is checked for status and body. §15.2 R-38.4 repeats the distinction and retains the D-15 naming/commenting instruction.
- SPEC §14's malformed-route risk cell now qualifies “no old-route change” with “except the malformed-tags cases, which answer 400 under R-56”.
- The diff contains only these three changes to SPEC.md. Nothing passed in round 1 is undone by the displayed changes; no new defect found.

Checked: ran and read `git diff 8515880 1418150 -- tsf/spec`, against the round-one verdict and supplied scope. Not checked: changes outside that diff, later drafts, runtime or tests.
