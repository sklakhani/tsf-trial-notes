# S7 delta check, round 1

Compared section 13 of records diff `128fdc0..5d44711` with supervisor-ruling-1 items 1–9, D-22 and experiment x9 correction/x10. These are **reasoned text comparisons**; I ran the requested read-only git diff, not either experiment, product or tests. Experiment results are attributed to its author, not independently verified. The diff included sections outside 13; I assessed only 13.

| Ruling / prior finding | Result | Evidence |
|---|---|---|
| 1 / F1, exact share prefix | PASS | §13.2 says path starts with `/share/` case-insensitively and bare `/share`/`/SHARE` get no headers; §13.6 records x10 and candidate test/review. |
| 2 / F2, malformed wrong method | PASS | §13.6 cites D-22 option A and describes changed 404 body. D-22 explicitly rules on the conflict previously raised; this is application of that ruling, not independent proof the earlier freeze meant this. |
| 3 / experiment claims | PASS with NOTE N1 | §13.6 distinguishes x9's malformed body from x10's oversized-body example and lists unrun cases; it identifies omitted environment variables. |
| 4 / F3, algorithm | PASS | §13.2 retains boundary order and refers to R-6.1; create is expressed as responsibilities and cites requirements, with synchronous boundary retained. |
| 5 / injected store | PASS | §13.2 specifies one boundary for both indexes, default fresh per app, and limits consistency claim for partial injected failures. |
| 6 / recurrence | PASS | §13.2 and §13.3 say forgotten token values can recur, negligible not impossible. |
| 7 / F4, port race | PASS | §13.5 calls probe best effort, serializes startup tests, retries a failed bind once and acknowledges the race. |
| 8 / F5, HMAC | PASS | §13.3 says persistent signing secret and reused ids mean an old token **could** open another note, retaining other objections. |
| 9 / alternatives | PASS | §13.4 compares digest with raw key, chosen with fixed port, injected store/source with global monkeypatch or public fault switch. |
| No unrelated section 13 movement | PASS, qualified | Diff also contains editorial rewording and formatting throughout §13, and updates x10 experiment evidence and header predicate alternative; these support the ruling or preserve prior meaning. No unrelated substantive change identified by text comparison. |

**N1 — NOTE — experiment environment and proof.** Section 13.6 says “The environment had fewer variables than RULES §5.2 names”, and states “D-21 A holds.” RULES §2 rule 6 requires the clean environment, not merely explaining why omissions seem harmless. The reported experiments provide useful observational evidence but do not establish compliance with that rule; no compliant rerun was independently verified here. Preserve this qualification at handoff; candidate tests in the exact clean environment remain necessary.

No product code or records were changed. No other independent runtime, network, or clean-environment verification was performed.
