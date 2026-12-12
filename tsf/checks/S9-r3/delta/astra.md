# S9-r3 fix delta — Astra

**FAIL.** Compared `git diff 373757cfc0951be42b676f2160a328da6d930919 f806ddb5a0a7e5c60487a5fc03135d08a49574b4 -- tsf/spec` against FINDINGS and reviewed D-28/D-29. Results are reasoned from the diff and named decisions, not product execution.

| Items | Verdict | Evidence in changed SPEC / TRACE |
|---|---|---|
| F1 | PASS | §13.2 moves exception after parser/path error list. |
| F2–F4 | PASS | Changes in r3 records confirmed decisions; §5.3 replaces “other malformed queries”; §3 change 3 adds the user-confirmed F2 line. D-28/D-29 Reviewed confirm. |
| F5 | FAIL | Baseline row, OUT-9, §13.2 and §14 distinguish parsing from AND, but §5.3 adds “Other unusual query shapes that do not fail today are answered as today,” which still promises unchanged answers when AND can change them. |
| F7 | FAIL | §15.2 gives existing tests their names and maps their criteria, but §15.5 says new tests together cover “every criterion ID mapped to a test in §15.2,” including R-2.1 and R-53.1. This contradicts the stated exception and requires unnecessary duplicates. |
| F8 | PASS | §7.2 and TRACE R-22 update status; Changes in r3 lists sections. |
| F12 | PASS | §5.3 and §7.3 state other-note consequence and per-draw odds. |
| F14–F21 | PASS | §13.3 limits rejection to share handlers; §1 qualifies consequences; §7.3 states risk of creating a link; §5.4 limits claim to parsing; §8.1 identifies per-instance IDs and link store; §6 qualifies criterion convention; §13.6 says three experiments. |
| F22–F26 | PASS | §5.3 and OUT-9 qualify object query; §5.3 adds parser error; §5.2 adds public-address step; §16 explains HEAD; R-56 defines exact body as no-stack/path check. |

**MUST FIX 1 — F7 contradiction.** In §15.5 replace “together they cover every criterion ID mapped to a test in §15.2 and every X-n” with “together they cover every criterion ID mapped to a new test in §15.2 and every X-n; R-2.1 and R-53.1 are evidenced by the existing tests and the test-to-criterion table.” Keep names of the existing three tests unchanged.

**SHOULD FIX 2 — F5 residual contradiction.** In §5.3 replace “Other unusual query shapes that do not fail today are answered as today and are not promised a particular result” with “Other unusual query shapes that do not fail today are read (parsed and converted) as today, then matched under AND; no particular result beyond the stated criteria is promised.”

**NOTE — two additions:** §3 change 3 assigns its last sentence to the R-56 ticket when separate, consistent with D-26's document-with-behaviour rule. §13.2 adds the `[object object]` qualifier to the same query example as F22; it aligns with OUT-9 and §5.3. No other unrelated additions were identified in the inspected diff. The user-approved one-line wording is broad when read alone, but matches revised D-28 exactly; the full R-56 specifies the controlling boundary.

Checked: ran fast-forward and the specified diff, read FINDINGS and D-28/D-29; compared each of the 21 ruled items and the two identified additions. Did not run tests, inspect the full draft beyond diff context, fetch external sources, or independently verify historical observations; no outside fact is newly asserted.
