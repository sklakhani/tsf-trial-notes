# r3-delta round 1 — Astra

Compared only the requested diff 9bc5791459bd0e84c098c2273b4498ddc88ac0bd..8515880d560122be32e466b4fbbc625a68a029f9, `tsf/spec`. Verdict **FAIL** for the remaining unqualified instruction below. Results are reasoned from that diff, not tests.

- **PASS — prior SHOULD FIX:** §15.2 rows R-38.4 and R-71.3 now require naming and commenting each old-route control as a known weakness under A-3, and status-only checks.
- **PASS — prior MUST FIX disposition:** D-27's mistaken priority wording is assigned to the supervisor, who states “existing priorities retained”; the decision entry itself is not part of this diff and its recording is not verified here.
- **PASS — A-5 scope note:** “Changes in r3” separately identifies its status updates; §16 step 1 no longer asks the user to decide A-5. The supervisor declined the extra coercion tests.
- **PASS — D-29:** summary, approach and glossary qualify the no-id-use exception.
- **FAIL — old-route qualification:** the changed §14 row “Malformed share paths and route errors” qualifies its evidence cell, but its builder/tester cell still instructs verification of “no old-route change (R-36–38)” without the R-56 exception. This falls short of ruling (1).
- **PASS — scope of this diff:** the remaining changes are the listed qualifications, test instructions, A-5 status disclosure and operator step. No unrelated change appears in this diff.

**SHOULD FIX:** In the §14 row's builder/tester cell replace “and no old-route change (R-36–38)” with “and no old-route change except the malformed-tags cases, which answer 400 under R-56 (A-3 option 2) (R-36–38).”

**NOTE:** §15.2 R-38.4 says “the test asserts the status only” immediately after requiring that the note still be listed. Clarify “the error response is checked for status only” so the separate preservation assertion is not read as forbidden.

Checked: ran the specified diff and inspected its changes. Did not open other draft content, run tests, verify decision recording, or check outside facts; none is newly asserted.
