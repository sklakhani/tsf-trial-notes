# r3-delta round 2 — Astra

**PASS.** Compared only the requested `tsf/spec` diff 8515880d560122be32e466b4fbbc625a68a029f9..1418150c5815856257f5d22591e83d09a2c84c09. The results below are reasoned from that diff.

- **PASS:** §14's builder/tester cell now qualifies “no old-route change” with the malformed-tags 400 exception under R-56, resolving the round-one SHOULD FIX.
- **PASS:** §6.3 R-38.4 and §15.2 now apply status-only to the 400 response and require the subsequent listing to be asserted normally, resolving the NOTE.
- **PASS:** The diff has exactly those three SPEC hunks and no other changes under `tsf/spec`; no new defect found in them.

Checked: ran and inspected the specified diff. Did not run product tests, open other draft contents, verify decision recording, or check outside facts; no outside fact is newly asserted.
