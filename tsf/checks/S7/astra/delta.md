# S7 delta check, round 1 — Astra

Compared only SPEC §13 at records `128fdc0` and `5d44711`, the round-1 ruling, D-22, and Opus's x9 correction and x10 record. Verdicts are **reasoned** from these documents; the recorded experiments were run by Opus, not rerun by me.

## Ruling items

| Item | Verdict | Evidence |
|---|---|---|
| 1 / M1: slash predicate | **PASS** | §13.2 requires the case-insensitive `/share/` prefix and excludes bare `/share` and `/SHARE`; §13.6 records x10's bare-path observations and calls for review and a test. |
| 2: D-22 malformed wrong method | **PASS** | §13.6 gives `PUT /notes/%E0%A4%A/share` as 404 JSON and identifies the chosen D-22 edge. |
| 3 / S1: experiment claims | **PASS** | §13.6 distinguishes x9's malformed JSON and GET throw from x10's oversized body, simultaneous requests and other cases, and lists remaining unrun cases and the four environment variables. One pair is not presented as load proof. |
| 4: algorithm detail | **PASS** | §13.2 preserves the ordered middleware/router/parser/old-route boundaries and refers the guard order to R-6.1; create is described by responsibilities and source requirements. |
| 5 / S2: injected store | **PASS** | §13.2 gives one per-instance boundary owning both indexes and a fresh default, with no partial-throw consistency claim; R-38 is named for its tests. |
| 6 / S3: recurrence | **PASS** | §13.2 and §13.3 state forgotten values can recur, negligibly but not impossibly, with live collisions redrawn. |
| 7 / S4: port race | **PASS** | §13.5 calls the probe best effort, serializes startup tests and retries a failed bind once; see N2 about the wording of failure detection. |
| 8: HMAC | **PASS** | §13.3 now conditions the different-note risk on a persistent signing secret and retains the two other objections. |
| 9 / S5: alternatives | **PASS** | §13.4 states the requested raw-key, fixed-port, global monkeypatch/public-switch alternatives and reasons. |

**Scope of changes: PASS with qualification.** The §13 comparison also shows editorial rewrites, citation adjustments and the requested new x10 evidence, beyond the minimum words needed for the listed fixes. I found no unrelated substantive change within §13. I did not assess changes to other sections, as instructed.

## New defects and notes

**SHOULD FIX — §13.5, review versus test.** The text says the code-review criteria including R-36.5 are checked “not by a test”, immediately followed by a required bare-path test. **Exact fix:** say R-6.1, R-23.1, R-31.2 and R-39.1 are review criteria as applicable, and R-36.5 requires review **and** its path tests; record both kinds of evidence in TRACE. This aligns the sentence with ruling item 1 and the §15 plan.

**NOTE N2 — §13.5 startup retry.** “the child exits, or reports `EADDRINUSE`” can be read as treating every early exit as a bind failure. **Exact fix:** retry once on an identified bind failure such as `EADDRINUSE`; report a different early exit as a test failure with captured output. This is a reasoning finding; no retry was run.

**NOTE — §15 implications for the acceptance-plan check.** At my submitted §15, R-36.5 already calls for review and GET tests of `/share`, `/SHARE`, `/share/T` and `/SHARE/T`; D-22's malformed PUT is mapped under R-37/R-39. The x10 share-body and simultaneous-create observations are recorded in §13.6 but my §15 map does not explicitly call for repeating those two experiments on the candidate. **Exact fix for §15:** add candidate tests: send an oversized body to an existing share POST and verify the normal share response rather than 413, with the old POST body-limit control; concurrently POST twice for a fresh note and verify 201/200 and the same URL. These are checks of the chosen approach and one observed pair, not proof of all concurrent schedules. Retain the bare-prefix tests and do not treat throwaway x10 as candidate evidence.

## Checked and not checked

**Ran:** read-only comparison of the two section texts and read the ruling, decision, experiment record and my prior check; no product or test command. **Reasoned:** all verdicts, scope assessment and fixes. **Not verified:** x9/x10 independently, the eventual implementation, actual port retry, candidate tests, other sections or other checkers' keys. No records or product files were changed.
