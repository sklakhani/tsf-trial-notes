# S6 draft note — Astra

Drafted SPEC sections 10, 11, 12, 14 and 16 on records SPEC `d01813d`, leaving other sections intact. The input did not set a speed target; I asked the supervisor about a proposed 95%/100 ms local test. The supervisor chose D-18 at records `6b788df`: no speed target; timings informational. I read that entry at the later commit without changing the SPEC base. No unapproved latency number is included as a target.

**Ran:** Node and npm version commands in the worktree's clean HOME: v22.24.0 and 10.9.9; inspected the root listing for a licence file. **Read:** assigned SPEC/TRACE, decisions/assumptions, research/drift, RULES §5, S5 ruling item 11, source/test/package/CI and D-18. Prior tests and research are attributed to their records, not rerun. **Reasoned:** service-down effect, applicability of quality categories, proposed ownership and operator steps. No new requirement or dependency is chosen.

**Not done / not checked:** no product execution, test suite, install, namespace test, browser, network fetch, advisory query, licence audit beyond the root listing/package metadata, legal conclusion, production environment, actual external cost or deployment. Registry and boundary availability are not proved. Sections outside the named five and TRACE are unchanged relative to the base snapshot; pre-commit scope and secret checks are recorded in handoff.

## Fix round 1

Applied the supervisor's ruling to §§10, 11, 12, 14 and 16 starting from records SPEC `39176c1`: added HTTPS, ownership, expiry and CI risks; explicit limits; API and quality details; D-20 test injection and startup needs; advisory re-check method; and operator steps. D-19–D-21 and the updated D-13 were read. The D-21 router experiment is a prerequisite recorded in its decision, not a claim that it ran here. Cookie-based CSRF is distinguished from requests possible against an unauthenticated API; output capture is paired with review, and the advisory re-check remains unverified until authorized and run.

**Not run:** product, tests, CI, advisory re-check, router experiment or external fetches. **Reasoned:** risk interpretation and the implementation-independent checks. **Not checked:** actual deployment, operator boundary, browser behavior, or later advisories. Scope and secret scans are recorded in handoff.
