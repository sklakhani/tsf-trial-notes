# S7 final wording delta

Compared records diff `5d44711..8185470`, §13, and `tsf/checks/S7/supervisor-edit-2.md` against RULES §5.2–5.3 and SPEC §6 R-36.5, R-9, R-10, R-68 and R-69. Findings are **reasoned from those texts**. I ran the read-only git diff, not tests or a server; the supervisor's reported ephemeral range was not independently read or verified.

| Item | Result | Evidence |
|---|---|---|
| R-36.5 review and tests | PASS | §13.5 now calls for both source review and tests for `/share/T`, `/SHARE/T`, `/share` and `/SHARE`, with TRACE recording both. This adds tests without weakening R-36.5's every-method and no-other-path source review. |
| Retry wording / final replacement | PASS | The earlier probe and retry are removed; §13.5 says a failed bind or other early exit is a test failure with captured output. No ambiguous retry remains. |
| Assigned port and startup criteria | PASS, qualified by N1 | §13.4–13.5 use an assigned port below the reported ephemeral range, one startup test at a time in its own namespace, with output captured. This supports the separately configured startup cases in R-9, R-10, R-68 and R-69 and follows RULES §5.2–5.3 provided the supervisor assigns an appropriate port. |
| Other section 13 changes | PASS | The zero-context diff reports exactly three changed lines/hunks, all in §13.4–13.5 and corresponding to the described edits; no other §13 movement was identified. |

**N1 — NOTE — assignment is a prerequisite, not established availability.** §13.5 says “an assigned port” and gives “4301–4309” as an example. RULES §5.2 says “the agent's assigned port, digits only”; it does not itself allocate that example range. The test runner must use a port actually assigned for its run, below the applicable ephemeral range, and serialize access; do not treat the example as an assignment or the namespace as proof that every possible local listener is absent. The specified bind-failure reporting handles an unexpected conflict. This is reasoned; neither assignment nor range was checked by running a server.

No MUST FIX or SHOULD FIX found in this limited delta. No product code or records were changed, and no independent runtime verification was performed.
