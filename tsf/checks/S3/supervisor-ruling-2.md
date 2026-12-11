# S3 fix round 2 (the last): the supervisor's ruling

Both delta checks of round 1 passed with no MUST FIX (`tsf/checks/S3/opus/delta.md`, `tsf/checks/S3/s3check/delta.md`). Round 2 applies what remains, all of it editorial:

1. **SHOULD FIX (both checkers): ETag.** Add the one [ran] sentence s3check gives in its delta.md to O-B11 (`res.json` sends a weak ETag and no Cache-Control), attributed to s3check, so the change list at the end is true.
2. **SHOULD FIX (Opus D-S6):** mark the edit at R:249 ("far above" → "meets OWASP's stated minimum …") as "[merge edit …]".
3. **Notes, all applied:** merge the two adjacent "obvious approach fails" lists into one (s3check N1, Opus D-N10). Mark the three unmarked ruled edits at R:100, R:123, R:517 and the title fix at R:523 (s3check N2, Opus D-N7). Reword the R:305 mark as Opus says (D-N8). Tag the Gist API bullet "DRIFT D06" (s3check N3). Move the M08 line to "Not established" and say it is settled in the entries (s3check N4, Opus D-N11). Write "DRIFT B05" and "DRIFT D06" in full, and fix the dangling "(section 3)" and "(section 4)" (s3check N5, Opus D-N9, D-N14). Use neutral wording for agents, with no gendered pronouns (s3check N6, Opus D-N13). Correct "These five are the only complaints found" (s3check N7). Move s3check's C2 to O-B14 (Opus D-N12).
4. Add a "Changes in round 2" list. Change nothing else.
