# S9-r4 delta check — Astra

**PASS.** Compared the requested `tsf/spec` diff 26bea5574c000a1b6d79e571fc4727f71ddac611..a35dbd04cde3c55e446ad58d9d890a4a9d85f06e to the last user-answer section, D-28 and S9-r3 blessing ruling. Findings are reasoned, not a product test.

1. **PASS — exact wording:** the new r4 note, updated r3 note, and §3 change 3 each use the user's chosen sentence word for word: “A `tags` value the server cannot read (a `tags` in the body that is not a list, or a list element or `?tags` value that cannot be turned into text) answers 400 `{"error": "invalid tags"}`.” No other old quotation is changed or appears in the diff.
2. **PASS — scope:** the sentence names a non-list body, an unconvertible list element and an unconvertible query value, consistent with D-28 option A and the R-56 boundary previously checked. D-28 and R-56 retain the valid-text precondition and existing text-first order; the shorter user-approved document sentence does not restate that order.
3. **PASS — boundary:** §7.2 points to §16 step 2 for GET and HEAD; it keeps the distinction between the app's response and what the external boundary actually forwards.
4. **PASS — revision:** header identifies r4 as the r3 freeze plus the user-approved wording; the r4 note identifies the wording change and the §7.2 pointer and says behavior is unchanged.
5. **PASS — scope of diff:** only the header, notes, exact §3 sentence and §7.2 pointer changed under `tsf/spec`; TRACE has no diff. No new defect found.

Checked: ran fast-forward, read the named user answer, D-28 and ruling, and inspected the specified diff. Did not run product tests or read the whole draft outside diff context; no external facts are newly asserted.
