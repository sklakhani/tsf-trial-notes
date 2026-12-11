# S8 acceptance-plan draft note — Astra

Based SPEC on records `58505a381957a14e5b2e66ef05b8abbb20ef41f0`, replacing only the §15 heading. Read the named inputs and the S7 experiment; mapped all 57 Must/Should requirements and their criteria. Later R-56–R-67 is not mapped as built. S7 supervisor ruling 1 item 1, supplied after this base, resolves bare `/share` headers: added the requested R-36.5 review and path tests. The same message supplies D-22's wrong-method malformed-path edge, mapped to R-37/R-39; the numbered entry itself was not opened at the earlier base.

**Assumptions:** port selection must handle a bind race; test names and exact files remain builder choices, but each criterion gets its own recorded evidence. A review fallback for R-31.2 is explicitly conditional as §6 states. Demonstration is a script specification, not an executed command; a future client and exact candidate must be vetted under RULES before it runs. The plan requires no new target or numbered decision beyond the supervisor's supplied S7 ruling/D-22; D-18 keeps speed without an acceptance target. The cited 68-package count is the RULES/RESEARCH snapshot and the actual candidate lockfile must be checked at build.

**Not done / not checked:** no product code, tests, demo, npm install, CI, network fetch, advisory lookup, external boundary or production key. Opus's experiment is read and attributed, not rerun. No S8 key was opened. Read SPEC, TRACE, decisions, assumptions, RULES §5, code/test and the experiment; only §15 and this note changed. Pre-commit scope and keyword secret scan are recorded at handoff.

## Fix round 1

Applied supervisor ruling items 1–13 to §15: suite and baseline evidence, independent reviews, assigned ports, additional behavioral and privacy checks, demonstration, boundary handoff, protected-file diff and dated advisory fetch. Assumed the baseline comparison requires supervised vetting as stated. The baseline and candidate tests, demo, advisory fetch and operator checks have not been run in this drafting round. No product code was changed.
