# S9-r3 delta check

**FAIL** — one unresolved inconsistency in the F7 fix. Judgments are reasoned from the specified diff and rulings; no tests were run.

**MUST FIX — F7's new-test coverage still includes the existing-test criteria.** SPEC §15.5 item 1 now says “Every new test's name contains its criterion ID, and together they cover every criterion ID mapped to a test in §15.2 and every X-n.” The next sentence says “The three existing tests keep their names; their criteria (R-2.1, R-53.1) are evidenced by the test-to-criterion table”. Taken literally, the first sentence still requires new test names to cover R-2.1 and R-53.1, contrary to F7's explicit exception and §15.2's revised instruction. **Exact fix:** change “every criterion ID mapped to a test in §15.2” to “every criterion ID mapped to a new test in §15.2, excluding R-2.1 and R-53.1, which are evidenced by the existing tests and the test-to-criterion table”; retain coverage of every X-n and the independent review.

**PASS — F1–F5, F8:** §13.2 moves the exception after the old error-page list; §5.3 replaces “other malformed queries”; §3 inserts the user-confirmed D-28 line and the revision note records the D-28/D-29 review. B05, OUT-9, §5.3, §13.2 and §14 distinguish reading from AND matching. §7.2 and TRACE R-22 update review status. D-28 option A and D-29 no-id outcome remain intact; the docs line matches revised D-28.

**PASS — F12, F14–F26:** the diff adds token recurrence consequence and stated odds (§5.3, §7.3), narrows the share-handler rejection (§13.3), qualifies the summary (§1), clarifies link inquiry (§7.3), parser scope (§5.4), instance lifetime and link store (§8.1), criterion convention (§6), experiment count (§13.6), object-query control (§4, §5.3), malformed JSON and public address (§5), HEAD (§16), and exact-body check (§6 R-56). F6, F9–F11, F13 and F27–F32 were contested or declined in the findings and require no fix under those rulings.

**Scope:** the displayed diff changes SPEC and TRACE in the areas described above; no unrelated change was identified. This is not a full reread or proof of runtime behavior.

Checked: ran `git diff 373757c f806ddb -- tsf/spec`; read `tsf/checks/S9-r3/FINDINGS.md` and D-28/D-29 and compared the listed rulings. Not checked: other files, implementation, tests, actual document changes, external facts or any later revision.
