# S9-r3 fix delta, round 2 — Astra

**PASS.** Compared the requested `tsf/spec` diff f806ddb5a0a7e5c60487a5fc03135d08a49574b4..985bb56b8d478dd9fec2a0770aa9d0d65e48302d. Verdict is reasoned from the diff.

- **PASS F7:** §15.2 and §15.5 explicitly except R-2.1 and R-53.1 from new-test coverage and map them to the three existing tests, whose names stay. New tests still carry criterion IDs and X-n coverage remains required.
- **PASS F5:** §5.3 now says unusual query shapes are parsed and converted as today and matched with AND, removing the conflicting unchanged-answer promise.
- **PASS scope:** only these three SPEC hunks appear. None of the other fixes previously passed is undone by this diff.

Checked: ran and inspected the specified diff. Did not run product tests, inspect other draft content, or verify outside facts; no new external facts are asserted.
