# S9 reread fixes — independent delta check

Compared the specified `434111b..02ecb23` diff with REREAD-FINDINGS, the cited entries, §6/§13/§15, TRACE, and baseline `docs/product.md` at `6483897`. Verdicts are reasoned from the documents; no product tests were run.

| PROPOSE FIX row | Verdict | Evidence |
|---|---|---|
| R-36.5 vs R-70 | **PASS with S1** | §15 distinguishes no-store on share POST from all three on `/share/`; §6 requires no-store on the 201/200. The added absence assertion has the qualification in S1. |
| X-2 option | **PASS** | §15 now uses `workspaceKey`, matching §13.2. |
| R-6.1 digest | **PASS** | §6 says the factory computes the configured digest once; §13.2 stores only that digest. |
| D-7 weak/strong sense | **PASS** | D-7 separates the feature's route scope from A-5's external boundary. |
| GET and HEAD boundary | **PASS** | §§5.2, 7.2 and glossary name both; section 3 text was aligned as well. |
| Section 3 anchors | **PASS** | Baseline `docs/product.md` contains the named DELETE, GET tags and Revocation bullet prefixes and the F3 heading. |
| D-22 edge | **PASS** | R-39.4 states malformed-path JSON 404 and valid-path Express 404; TRACE and §15 include R-39.4. |

**Other movement: PASS.** The diff additionally records the specified escalations A-5, A-3 option 1a, D-9 and D-27, and updates the document and acceptance cross-references for the same fixes. No unrelated change found in the named diff.

## CONTEST rows

- **Unreviewed decisions in documents: PASS.** §3 requires the changes after the gate; they are specification wording at this stage.
- **Startup over-engineering: FAIL on cited detail.** R-68/R-69 do send delete requests to a spawned server; R-9.1 checks create/list and R-10.1/.2 check startup output, not deletion. A known port remains needed by the spawned HTTP tests and the broader rationale is not disproved. See N1.
- **Injection for tests: PASS.** §13.2 cites D-20 and names the interface to be fixed by the ticket.
- **Rotation and rollout: PASS.** A-4 offers persistence as option 2, and §16 says to save needed notes before deployment.
- **Baseline run versus seams: PASS.** §15.5 explicitly says the baseline ignores factory options; the run must record and examine outcomes.

## Defects

**SHOULD FIX S1 — §15.2 R-36.5 against R-70.** The new row requires POST `/notes/1/share` to carry neither Referrer-Policy nor X-Robots-Tag. R-70.2 says those two headers are *not required* there, which does not require their absence. The row therefore adds a stricter test not established by that criterion. **Exact fix:** assert `Cache-Control: no-store` on 201 and 200 per R-70, and say the other two headers are not required; keep the review that D-13's three-header middleware is scoped to `/share/`.

**NOTE N1 — REREAD-FINDINGS startup CONTEST row.** Replace “R-9, R-10, R-68, R-69 send a delete to it” with “R-68 and R-69 send a delete to it; R-9 exercises create and list and R-10 checks the output.” No change to D-25 is implied.

## Checked and not checked

**Ran:** read-only specified Git diff, snapshot reads and baseline document read; Git whitespace check on this report. **Reasoned:** all findings and verdicts. **Not run:** product, tests, spawned server, external boundary or CI. No records file or product code was changed.
