# S4 delta check, round 1 — FAIL

Reasoned from the ruling, draft note, requested diff e602088..d508e91, and current records D-2, D-5 and D-16; no product execution or independent research. I ran the requested git diff (hooks disabled via env.sh), and read the d508e91 S4 requirements. Sections 7–9 belong to S5 and are not evaluated. Ruling and previous defects are assessed against changed text, not a full fresh review. Git diff includes S5 changes, deliberately excluded here. The worktree's current decision entries were read as instructed; I did not independently establish its HEAD identity.

## Ruling items

1. **PASS:** R-5/R-6 state raw header count before comparison, SHA-256/timingSafeEqual, unequal-length and case cases, including the joined-value collision and single-header control.
2. **PASS:** R-15–R-20 cover no filter, positive empty piece, spaces, repetitions, supersets, no match and order. The 1000 cut is explicitly observed, not generalized as a promise.
3. **PASS:** R-13/R-40–R-53 and flow §5.3 cover the listed freeze cases and scoped 500/413 examples. Separate D-16 was not part of this ruling (N1 below).
4. **PASS:** R-22 covers create and revoke without key, both set and unset, with D-3 and unreviewed A-5.
5. **FAIL:** R-29–R-32 include isolation, active collision and restart/ID reuse cases, but the narrowed D-5 was misstated as an absolute guarantee within one process (M1).
6. **PASS:** R-37–R-39 cover malformed paths, fault-injected failures for each route, old errors and route inventory/wrong method.
7. **PASS:** §6 priorities and TRACE explicitly say both Must and Should are built, Later not.
8. **PASS:** Later criteria marked illustrative and decision-dependent, former key and bounds bundles split, absolute URL stated.
9. **FAIL:** The warnings, roles and directive language are fixed, but §6 claims “Each criterion is self-contained” while multiple changed criteria reference previous server states and outputs rather than specifying them (S1).
10. **PASS with qualification:** Listed bundles are split, 67 rows and criteria are present in TRACE, counts read as 18 Must, 37 Should, 12 Later. R-22 and R-38 remain multi-behavior groupings; item 10 specifically enumerated other bundles, so this is a readability concern, not a claimed failure of that item.

## Previous defects

- **F1 PASS:** R-6.1 provides the D-2 code-review criterion.
- **F2 PASS:** R-5.2 and R-5.3 handle repeated-header collision and its control.
- **F3 PASS:** R-15–R-20 repair the empty-filter contradiction and requested cases.
- **F4 PASS:** R-40–R-51 and §5.3 specify the observed baseline examples and validation order.
- **F5 PASS:** R-22 explicitly tests unkeyed management with both key states.
- **F6 FAIL:** isolation, collision and restart cases were added, but draft incorrectly retains within-process absolute non-reuse (M1). R-28.1 and R-32.2 also need to express the ruling's negligible collision qualification.
- **F7 PASS:** R-38.1–.3 specify injected internal errors, status/body and share GET headers.
- **F8 PASS:** Later proposals are split and labeled non-executable, unresolved decisions as directed; listed prior bundles are split and trace updated.
- **F9 FAIL:** Directive wording, route inventory, warning streams and token case setup are repaired, but self-contained criteria remain incomplete (S1).

## Findings

**MUST FIX — M1: narrowed D-5 is contradicted in the S4 draft.** SPEC §5.4 step 2 and §6.3 after R-32 both state “Within one server process, a revoked token never works again.” Current D-5 chosen says “A revoked token is removed and not remembered ... It could work again only if the same 256-bit value were drawn again, in the same process or after a restart”; active tokens alone are collision-checked. These statements can force a tombstone mechanism that D-5 excludes. Replace both absolutes with D-5's same-process and cross-restart negligible-but-nonzero recurrence, and qualify §5.3 step 7, R-28 title/criterion and R-32.2 so they do not impose impossible absolute non-reuse. For normal test cases specify the next draw differs; add a forced retired-token collision case only if consistent with the ruling (it may be reissued), not a permanent-denial promise. Check §17 and TRACE for remaining absolute wording.

**MUST FIX — N1: apply D-16 to S4 delete/startup requirements.** D-16 chosen says a key with “leading or trailing whitespace, or with any character outside printable ASCII ... exactly like an unset key ... same warning line.” SPEC §5.2, R-6–R-10 and TRACE still describe only unset/empty and R-6 directs all other values to hash comparison. Add D-16 to the flow, invalid-key guard before comparison and startup warning requirements; add cases for leading and trailing spaces, non-ASCII and control characters, showing server starts, exactly the D-1 warning and 401/no deletion; add a valid internal-space control. Cite D-16 and update TRACE. This decision was added after the drafter started, so it is a new delta finding, not a failure of the original ruling.

**SHOULD FIX — S1: criteria claim self-containment but rely on other criteria.** §6 says “Each criterion is self-contained” and ruling 9 calls for state and request in each. Examples: R-15.2–.3 say “the same server”; R-17.1 says “the server of R-15.1”; R-20.2 says “the same server”; R-39.3 and R-43.2–.3 likewise refer to preceding examples. R-14.2 says “the same status, body and header as R-14.1.” Give each its own explicit server/note state, request and expected observable status/body, or amend the ruling through its owner; do not assert the criterion is self-contained while it relies on another.

**NOTE — evidence:** D-5's narrowed chance and D-16's Node-header observations are decisions/research read here, not verified by running a server. No tests, installs, network access, gh or push were run. The original draft note describes only its own authored changes; the S5 diff is outside this check.
