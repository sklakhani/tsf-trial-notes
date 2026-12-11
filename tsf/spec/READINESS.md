# READINESS.md — is the specification well-defined?

Revision measured: **r2** (`tsf/spec/SPEC.md`, frozen in run 3; the commit is in the `SPEC FROZEN: r2` line of `tsf/STAGE-LOG.md`). Measured by the supervisor at the end of run 3 (a spec run). **A spec run gives no verdict.** It reports the table. W5 and W8 cannot pass until the user has been asked, which is the review run's work.

| | Counted | Passes at | r2 | Result |
|---|---|---|---|---|
| W1 | Sections missing, empty, or "not applicable" without a reason | 0 | 0. All 17 sections are present; section 9 (money) is "not applicable" with its reason | PASS |
| W2 | Must and Should requirements lacking an id, a priority, or a criterion naming an observable result | 0 | 0 of 59 (20 Must, 39 Should; script check) | PASS |
| W3 | Requirements with no source in `TRACE.md`; things the input asks for that no requirement covers and the scope does not list as out or Later | 0 and 0 | 0 and 0. All 71 rows have a source; the three asked-for changes are sections 6.1–6.3 | PASS |
| W4 | Places that say TBD, TODO, "to be decided", or ask a question | 0 | 0 (search; the hits are "todo 0" in a test summary and `?` in URLs) | PASS |
| W5 | Entries, the user's call, reaching a Must or Should requirement, not yet reviewed or still unknown, or answered and not applied | 0 | **2**: A-5 (URGENT; reaches R-21–R-39, R-40, R-46, R-53, R-70, R-71) and A-3 (reaches R-40–R-53). A-1 is answered and applied in r2 | **FAIL** (a spec run asks nobody) |
| W6 | Contradictions found and not resolved; `DRIFT.md` rows not AGREE with no requirement or entry saying which side stands | 0 and 0 | 0 and 0. Every contradiction the checks found was fixed with a passing delta. Every non-AGREE DRIFT row is placed in section 3's table (changed by design, or kept by A-3) | PASS |
| W7 | Blockers and Majors from the panel and blessing still open; required goldfish that did not run | 0 and 0 | 0 and 0. Each is fixed with a passing delta check, contested with a citation, or made an entry (`tsf/checks/S9/FINDINGS.md`, `REREAD-FINDINGS.md`, `blessing/RULING.md`). Every required goldfish ran: the first panel, the re-read panel and the blessing. Three codex seats first returned partial reads, were asked once more, and read every line | PASS |
| W8 | The user has confirmed the blessing's paraphrase of this revision, or of the one it was fixed from | yes | **no** (the paraphrase of r1, with what changed for r2, waits for the review run) | **FAIL** (a spec run asks nobody) |
| W9 | PRODUCT questions from the panel and blessing still open | 0 | 0. Each is answered at a cited place, or is an entry (A-3, A-5, D-4 option B, D-7's `{text, tags}`, D-9 option B, D-27), or is Later | PASS |
| W10 | Things under "What the build needs" neither proved available nor stood in for by a named fake | 0 | 0. The toolchain is proved: the baseline tests ran in the clean environment in S0, and installs and throwaway runs succeeded in S3 and S7. Every test need has a named fake (D-20's options, `node:net`, a spawned server on the assigned range, a fresh instance). The boundary, HTTPS and the advisory re-check are not build needs: they are the user's steps, or recorded as unverified (section 16) | PASS |

**Reported beside it, deciding nothing:**
- Requirements changed this run: all 71 are new in cycle 1 (20 Must, 39 Should, 12 Later).
- Tickets expected: 3 to 5. The blessing said 3–5, the first Builder seat 4, the re-read Builder seat 3.
- Blessing confidence on r1: 65/100. Its view: 68 with R-48, R-49 and R-52 moved to Later (recorded against D-27).

**What is left before a READY verdict:** the user answers A-5 (urgent) and A-3, or delegates them, or moves what depends on them to Later. The user also confirms the blessing's paraphrase. Nothing else in the table fails.

## Order of the review (for the next run)

Built from the S10 consultant's ranking (`tsf/checks/S10/consultant/report.md`) and section 5's rules. Riskiest first:

1. **What moved since run 3** (Step 2): nothing yet. The user's answer to A-1 is taken up in r2.
2. **The blessing's paraphrase** (`tsf/checks/S9/blessing/report.md`, "What it proposes" and "How the product works as described"), shown with what changed for r2 (`tsf/checks/S9/blessing/RULING.md`). This is W8.
3. **A-5 (URGENT)**: who can reach the server; the boundary and HTTPS, or the key on creating and listing notes. If option 2 is chosen, D-3 follows, and R-21.1, R-22, R-40.1, R-46, R-53, section 7.2 and section 3's change 5 change.
4. **A-3**: the freeze. Option 1 keeps today's behaviour, including the known weaknesses. Option 1a adds a global handler that hides stacks. Option 2 fixes B05 and its query twin. Option 3 puts the key on creating and listing notes.
5. **One item for everything settled by a decision panel or the supervisor**, one line each, panel ones marked: D-1 to D-27 and A-2, A-4, A-6. The user may overrule any. Worth showing as choices the user may prefer: D-4 option B (absolute links from a `PUBLIC_BASE_URL` setting); D-7 `{text, tags}` (no id for outside readers); D-9 option B (trim spaces and drop empty tags; it changes today's parsing); D-17 option B (a minimum key length); D-18 option B (a speed target); D-27 options B and C (fewer freeze tests).
6. **The open floor.**
