# r4 delta check

**FAIL** — one stale source locator in the r3 history. Results are reasoned from the named records and diff; no tests ran.

1. **PASS:** §3 change 3 and both quotation occurrences in the revision notes use the user's selected line word for word: “A `tags` value the server cannot read (a `tags` in the body that is not a list, or a list element or `?tags` value that cannot be turned into text) answers 400 `{"error": "invalid tags"}`.” This matches D-28 “Revised in r4” and the outcome in the last section of the review record.
2. **PASS:** the line covers the non-list body, unstringifiable list element and unstringifiable query value of D-28 A and R-56. The existing R-56 qualification that text is validated first remains applicable; no behavior change appears in the diff.
3. **PASS:** §7.2 points to §16 step 2, retains the distinction between application responses and the operator's boundary, and adds no behavior requirement beyond that existing step.
4. **FAIL:** the r4 header and note identify r3's freeze, the wording and boundary-pointer changes accurately, but the existing r3 note now has a stale locator, described below.
5. **PASS:** the diff contains the revision and quotation changes and the §7.2 clarification only; no other move is shown.

**SHOULD FIX — stale locator in the r3 note.** The unchanged context in SPEC “Changes in r3” cites `tsf/source/2026-12-12-run5-review.md`, “last section” for the D-28/D-29 confirmation. The last section now begins “QUESTION FOR YOU (after the blessing of r3)” and concerns W8 and the rewording. The confirmation is in the preceding section, “QUESTION FOR YOU (S9, before the freeze)”. **Exact fix:** change the r3 note's locator from “last section” to “QUESTION FOR YOU (S9, before the freeze)” and leave the r4 note's last-section locator intact. This preserves accurate attribution without changing behavior.

Checked: ran `git diff 26bea55 a35dbd0 -- tsf/spec` and read the named review record, D-28 and blessing ruling. Not checked: other diffs, implementation, actual document edit, runtime or tests.
