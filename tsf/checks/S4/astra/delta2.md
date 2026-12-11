# S4 delta check, round 2 — Astra

Compared `d508e91..1284275` for SPEC and TRACE, limited to §§2, 4, 5, 6, 17 and TRACE; §§7–9 excluded. Read the round 2 ruling and drafter's Fix round 2 note. The addendum (a)–(e) is the supervisor's message. Verdicts are **reasoned**, not product execution. This is the last delta round and is not a fresh full review.

## Ruling: PASS/FAIL per item

| Item | Verdict | Evidence |
|---|---|---|
| 1. D-5 live-only and no unconditional non-reuse | **FAIL** | §5.4, the prose after R-32 and glossary Revoke now say revoked values are forgotten and reuse is negligible, not zero; R-31 redraws only live collisions. But R-28.1 still unconditionally requires a different URL and old 404 after a new draw; R-32.2 makes the same unconditional assumption after restart. The ruling explicitly includes “any criterion” (M1). |
| 2. D-16 invalid keys | **PASS** | IN-2, §5.2, R-6.1 and new R-68/R-69 handle invalid configuration; both examples assert warning, 401 and preserved note; two TRACE rows and counts added. A positive internal-space example would strengthen coverage (N1). |
| 3. Self-contained criteria | **PASS** | R-14.2, R-15–20, R-38.3, R-39.3, R-43.2–4, R-47.2 and R-48.2 now give their own cases; IDs are named as IDs, notes-share headers are not required, and D-15 500 cases assert status only. |

## Addendum: PASS/FAIL per item

| Item | Verdict | Evidence |
|---|---|---|
| (a) D-1 warning | **PASS** | §5.2, R-10.1, R-68.1 and R-69.1 use the supplied warning. |
| (b) D-13 pre-routing, all methods | **PASS** | R-36.3 and R-36.4 specify HEAD and OPTIONS, including headers and Allow; R-39.2 covers wrong-method headers. R-36's title remains universal and D-13 is cited. |
| (c) D-16 wording | **PASS** | §5.2 and R-69 use “does not match for any normal client,” not absolute impossibility. |
| (d) D-17 | **PASS** | §5.2 step 5 and IN-2 state no lockout/rate limit/failure log and operator key-strength guidance. |
| (e) R-28 title and §5.3 step 7 | **FAIL** | Both have the requested D-5 explanation, but still say after re-sharing there is a new URL and the old URL answers 404 without conditioning on the new draw. D-5 allows that draw to reproduce the forgotten token (M1). |

## Defects

### MUST FIX

**M1 — SPEC §5.3 step 7, R-28 title and R-28.1, R-32.2; TRACE R-28/R-32.** The new prose correctly says “the store holds live tokens only” and reuse is “negligible, not zero” (after R-32; D-5). Yet R-28.1 requires a URL different from the revoked `u` and `GET u` to return 404 after creation, for any draw. R-32.2 likewise requires old `u` to return 404 after a new instance has issued a link. If the controlled random source returns the forgotten token, D-5 permits reissuing it: these assertions fail and the old URL resolves to the new live association. §5.3 step 7, R-28 title and TRACE repeat the unqualified normal-case result.

**Exact fix:** qualify the flow and R-28/TRACE text: ordinarily the new token differs and the old URL remains 404; if the forgotten value is drawn again, it becomes live again, with negligible nonzero probability (D-5). In R-28.1 and R-32.2 explicitly arrange a fresh random draw different from the former token, then assert their stated results; add a controlled draw of a forgotten value, or a code-review criterion, showing that revoked values are not retained or rejected solely because they were previously issued. Keep R-31's live collision redraw. No persistence is implied.

### NOTE

**N1 — Internal-space control.** D-16 permits printable ASCII with spaces only between characters. R-68/R-69 cover padded and non-ASCII invalid values; they do not include a valid key such as `a b`. The ruling's two requested invalid cases are present. A positive control would distinguish rejecting every key containing a space from implementing D-16; this is a coverage suggestion, not a missing explicit ruling case.

**N2 — Scope and counts.** The requested diff changes §§4–6/17 and TRACE; no unrelated substantive change in the reviewed S4 sections was identified. The drafter reports 69 requirements (20 Must, 37 Should, 12 Later) and 69 trace rows. §§7–9 are excluded from this review. No checker key was opened.

## Checked and not checked

**Ran:** read-only requested git diff and source inspection; pre-commit whitespace and keyword secret scans. **Reasoned:** verdicts and collision consequences from D-5 and the specified changes. **Not run:** product, tests, a forced collision, network or external research. No product code or records-worktree file was changed. This check does not establish that a deployed boundary exists.
