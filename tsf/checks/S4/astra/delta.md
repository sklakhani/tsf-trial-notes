# S4 delta check, round 1 — Astra

Checked the ruling and the drafter's Fix round 1 note and ID table, and read the `e602088..d508e91` SPEC/TRACE diff. Only sections 2, 4, 5, 6, 17 and TRACE are assessed; sections 7–9 are my S5 draft, excluded. D-5 and D-16 were checked at `d508e91` because the brief explicitly requires D-16 assessment and the token decision was clarified after the first ruling. The check is **reasoned** from the changes and entries; no product/tests ran. This is a delta check, not a fresh full review.

## Ruling item by item

| # | Verdict | Evidence |
|---|---|---|
| 1. Comparison and repeated header | **PASS** | R-5.1–5.3 covers duplicate lines including `k, k` control; R-6.1 inspects D-2's ordering, hashing and timingSafeEqual; R-4.2 checks case. It avoids claiming whole-operation constant time. D-16, later added, requires additional handling (M2). |
| 2. Empty filter and cases | **PASS** | R-15–20 make absent/empty unfiltered, test AND, extra tags, none, order, case, spaces, empty pieces and repeated values; the observed 1000 cut is qualified. |
| 3. Freeze as testable requirements | **PASS** | R-13 and R-40–53 cover the ruling's enumerated examples; D-15's two 500 tests assert status only. Flow examples narrowed. Remaining scope from my earlier broader request is noted below, not misrepresented as a ruling failure. |
| 4. Open share management | **PASS** | R-22.1–22.4 test key set/unset and POST/DELETE without header, subject to A-5. |
| 5. Token lifetime and isolation | **FAIL** | R-27, R-29–32 add the requested tests and live-collision retry. However, the later D-5 at `d508e91` says revoked tokens are forgotten even within the same process; the draft still claims unconditional in-process non-reuse (M1). |
| 6. Three-route errors and route inventory | **PASS** | R-37–39 cover decoding, injected errors for each new route, old 500 behaviour, route inventory and representative wrong method. |
| 7. Should is built | **PASS** | §6 priorities explicitly make Must and Should required this cycle; Later excluded; TRACE repeats the rule. |
| 8. Later criteria | **PASS** | §6.6 labels illustrative, decision-dependent, non-executable; R-57–59 and R-62–63 distinguish the requested areas. |
| 9. Givens, whens, wording and roles | **FAIL** | Corrected R-36 title, startup streams, roles and T with a letter. Several criteria still use shared references or omit an exact body; and D-16's invalid-key startup/delete case is missing (M2, S1). |
| 10. Bundles and trace | **PASS** | R-2, R-7–9, R-33–34, R-54–55 split the named earlier bundles. IDs R-1–67 and corresponding TRACE rows appear once each; current-cycle priorities 18 Must, 37 Should, and 12 Later as stated. Some grouped behaviour remains where the ruling did not direct a split. |

## My earlier defects

| Defect | Verdict | Changed evidence |
|---|---|---|
| M1 empty-query contradiction | **PASS** | R-15 now specifies nonempty, R-16 empty/absent unfiltered. |
| M2 freeze criteria | **PASS, scoped to ruling** | R-40–53 and R-13 implement the ruling's enumerated preservation cases. My prior requests for malformed/non-JSON cases and separate live-instance isolation were broader than its enumerated list; they remain unverified (N1), not a reason to claim the supervisor's ruling failed. |
| M3 key comparison | **PASS** | R-5/R-6 with raw duplicate collision case and algorithm review. |
| M4 no-key share | **PASS** | R-22 with set/unset key and both management actions. |
| M5 lifetime/all-error | **FAIL** | R-29–32, R-37–39 follow the earlier ruling, but D-5 was revised again after the drafter started; M1 below. R-32.2 also asserts an unconditional 404 after a new share despite possible random reuse (M1). |
| M6 overstated input errors | **PASS** | §5.3 narrows string/null, query examples and observed 102,401-byte limit. |
| S1 self-contained criteria | **FAIL** | Several now specify examples, but R-17.1 depends on R-15.1, R-47.2 says “then”, R-48.2 “it”, and R-38.3 omits response header outcome; exact results are not fully specified (S1). Later cases are correctly marked illustrative. |
| S2 headers title | **PASS** | R-36 uses the ruled title and warns directives cannot recall copies. |
| S3 errors and route scope | **PASS** | R-38 fault injection; R-39 inventory and old routes. |
| S4 Should priority | **PASS** | §6 explicitly requires all Must and Should. |
| S5 roles | **PASS** | §2 describes bearer key and overlapping roles, and the external, unreviewed boundary. |

## Defects

### MUST FIX

**M1 — SPEC §5.4, §6 R-28/R-32 and §17; updated D-5.** The ruling narrowed lifetime, then the supervisor further ruled in D-5 at `7c3a775` (included by `d508e91`): “A revoked token is removed and not remembered: the store holds live tokens only” and reuse can occur “in the same process or after a restart” with negligible but nonzero chance. The new text after R-32 says “Within one process, a revoked token never works again”; §5.4 step 2 and the §17 “Revoke” entry repeat that claim; §5.3 step 6 also says the old link answers 404 from then on. R-28.1 requires a different URL unconditionally and R-32.2 requires old token 404 even after sharing, without excluding forced reuse. **Fix:** replace absolute same-process and post-restart promises with D-5's live-only and negligible-not-zero wording in all S4 sections. In R-28.1 and R-32.2 set up the random draw to differ from the old token for those ordinary examples; add a controlled revoked-token collision case showing reuse is possible, or a code-review criterion that revoked tokens are not retained and only live collisions are redrawn. Keep R-31 live-token collision retry. Update TRACE and glossary consistently. Do not require persistence.

**M2 — SPEC §5.2, §6 R-6–10, §4 IN-2 and TRACE: D-16 absent.** D-16, added after the drafter started, chooses treating a key with leading/trailing whitespace or characters outside printable ASCII (internal spaces allowed) as unset: same D-1 startup warning and all deletes 401. The current flow and criteria describe only unset/empty keys. **Fix:** add D-16 to scope, operator flow and a current-cycle requirement with criteria for whitespace-padded and non-ASCII keys failing closed and producing the D-1 warning, and a valid internal-space key remaining usable. Update R-6's review order to include the invalid-config check and add the TRACE row/citations/count. Do not trim the configured key. User review status stays unchanged.

### SHOULD FIX

**S1 — SPEC §6, criterion setup and outcomes.** The ruling says every criterion is self-contained and names exact observable status/body. R-17.1 refers to “server of R-15.1”; R-47.2 has no independent Given; R-48.2 has only “it”; R-38.3 does not state whether D-13 headers are required on the DELETE route; R-15.1's `[4, 2]` can mean IDs or entire JSON objects. **Fix:** restate the relevant server/note state and request in each criterion; identify `[4,2]` explicitly as returned IDs while preserving exact note fields where needed; state no D-13 headers are required on either notes-share route per D-14. Where only status is intentionally asserted under D-15, say so instead of inventing a body.

### NOTE

**N1 — The broader original M2 request.** The ruling explicitly listed the preservation examples to add; it did not direct separate criteria for malformed JSON, non-JSON content type or live independent instances, which I had suggested. R-47 tests a fresh app, not simultaneous instance isolation. The existing freeze and audit still describe these behaviours, but I did not independently rerun them in this delta.

**N2 — Scope of diff.** Ran the requested diff. S4 sections and TRACE reflect the ruling and renumbering; no unrelated substantive change was identified in those sections apart from the two defects above and criterion wording. Sections 7–9 are excluded and were not independently checked. No checker key read. The drafter's note predates D-16 and the final D-5 clarification, explaining rather than excusing the discrepancies.

## Checked and not checked

**Ran:** requested read-only git diff and `git show` of D-5/D-16, and source inspection. **Reasoned:** verdicts, source alignment and proposed fixes. **Not run:** product, tests, fault injection or external research; no draft, records worktree or product files were changed. The change is not rechecked beyond this assigned delta; no claim about deployed infrastructure.
