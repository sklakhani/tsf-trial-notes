# READINESS.md — is the specification well-defined?

Revision measured: **r4** (`tsf/spec/SPEC.md` blob `53eb1941c536d8e28d47aea005d501605042fe0b`, frozen in run 5 at `d513781cad6c6c810947ee6213ac52b8d079116e`; the `SPEC FROZEN: r4` line of `tsf/STAGE-LOG.md`). r4 is r3 with the user's rewording of one docs line and one pointer, fixed from the blessing of r3 and delta-checked by Astra and deltacheck (`tsf/checks/S9-r4/`); it is not blessed again. Measured by the supervisor at the end of run 5 (a review run). The r2 measurement of run 3 is replaced; it is in git history at `55c2de8`.

| | Counted | Passes at | r4 | Result |
|---|---|---|---|---|
| W1 | Sections missing, empty, or "not applicable" without a reason | 0 | 0. All 17 sections present; section 9 (money) is "not applicable" with its reason | PASS |
| W2 | Must and Should requirements lacking an id, a priority, or a criterion naming an observable result | 0 | 0 of 58 (20 Must, 38 Should; script check: every Must and Should heading has at least one criterion; 129 criteria in all) | PASS |
| W3 | Requirements with no source in `TRACE.md`; things the input asks for that no requirement covers and scope does not list as out or Later | 0 and 0 | 0 and 0. All 71 rows have a source (script check). The user's four asks: the delete key (R-1–R-14), AND (R-15–R-20), share links (R-21–R-39, R-70, R-71), the malformed-tags 400 (R-56) | PASS |
| W4 | Places that say TBD, TODO, "to be decided", or ask a question | 0 | 0 (search; `?` only in URLs) | PASS |
| W5 | Entries, the user's call, reaching a Must or Should requirement, not reviewed, still unknown, or answered and not applied | 0 | 0. A-1 (run 2, applied r2), A-5 (run 4, kept, nothing to apply), A-3 (run 5, option 2, applied r3). D-28 and D-29, supervisor calls, were also confirmed by the user before the freeze of r3; D-28's docs line applied in r3 and reworded in r4 | PASS |
| W6 | Contradictions found and not resolved; `DRIFT.md` rows not AGREE with no requirement or entry saying which side stands | 0 and 0 | 0 and 0. Every contradiction found in the r3 checks, the S9 panel and the r4 checks was fixed with a passing delta check. B05 moved from kept to fixed (R-56); every other non-AGREE row is placed in section 3 | PASS |
| W7 | Blockers and Majors from the panel and blessing still open; required goldfish that did not run | 0 and 0 | 0 and 0. S9 panel and flow walk: 32 items ruled (`tsf/checks/S9-r3/FINDINGS.md`): fixed with passing delta checks, contested with a citation, or escalated and answered by the user. Blessing of r3: one Blocker and five Majors contested with citations to the user's own reviewed answers (A-5, A-3, A-4, D-14; `blessing/RULING.md`), one Nit fixed in r4. Every required goldfish ran in full: the flow walk, three panel seats (two codex seats first read partially, were asked once more and read every line) and the blessing (asked once more after a truncated first read) | PASS |
| W8 | The user has confirmed the blessing's paraphrase of this revision, or of the one it was fixed from, shown with what changed after | yes | yes. The user confirmed the blessing's paraphrase of r3, shown with what changed for r4: "Item 1: yes, that is what I mean. I confirm the reader's account of r3 (W8)." (`tsf/source/2026-12-12-run5-review.md`) | PASS |
| W9 | PRODUCT questions from panel and blessing still open | 0 | 0. Each is answered at a cited place, was put to the user and answered, or is contested with the user's own reviewed answer (mapping table in `FINDINGS.md`; `blessing/RULING.md`) | PASS |
| W10 | Things under "What the build needs" neither proved available nor stood in for by a named fake | 0 | 0. Unchanged since r2: the toolchain is proved (S0 baseline tests in the clean environment; S3, S7 experiments); every test need has a named fake. r3 and r4 add no build need | PASS |

**Reported beside it, deciding nothing:**
- Requirements changed this run: R-56 moved from Later to Should with 13 criteria; R-48 and R-49 withdrawn; R-38.4 given a new control; wording in §§1–17 and TRACE (r3, r4).
- Tickets expected: 4 to 5 (panel builder seat 4, blessing 5, r2's blessing 3–5).

**Numbers (a judgment each, not a measurement), on r3; r4 changes only the docs line's wording, which both workers named as their first guess:**
- Blessing (codex, no part in it): 72. Moving legacy edges (hex ids, non-string tag coercion, the 1000-parameter cut) to Later: 79.
- Opus (drafter of r3 and r4; says its number likely runs high): 78; about 87 with the docs line reworded, which r4 did.
- Astra (checker): 82; 85 with R-38.4 and R-71.3's status-only controls moved to Later.
- The spread is 10, under 15, so no exchange of reasons was needed.
- Supervisor: 81. The behaviour is unusually concrete. The blessing's lower number rests on the boundary, persistence and freeze, which are the user's own reviewed choices (A-5, A-4, A-3) and not questions about what the product should do. The top guess of both workers was fixed in r4.
