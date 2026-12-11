# S4 delta check, round 2 — FAIL

Reasoned from supervisor-ruling-2, the supplied addendum, the draft note's Fix round 2, the requested d508e91..1284275 diff and current D-13/D-16/D-17. Ran the requested read-only Git diff and inspected the changed S4 sections and TRACE. Did not check S5 sections 7–9, run product code or tests, fetch sources, or independently verify records HEAD. The results below concern the delta, not a fresh full specification review.

## Ruling

1. **FAIL:** §5.4, §6.3 following R-32 and §17 now correctly say a revoked token can recur in either process or after restart; R-31 limits redraw to currently live tokens. However R-28.1 and R-32.2 retain unqualified assertions contradicted by that decision (M1). The round-1 delta explicitly identified these criteria.
2. **PASS:** §5.2, R-6, R-68/R-69 and TRACE include D-16's invalid-key guard, examples and warning. Both examples test 401/no deletion.
3. **PASS:** Enumerated cross-references were expanded; R-15 names IDs, R-38.3 names the header exception and R-48/R-49 state status-only. Criteria use general definitions in §6; no independent product execution was done.

## Addendum

- **(a) PASS:** §5.2, R-10.1, R-68.1 and R-69.1 quote the revised D-1 warning.
- **(b) FAIL:** R-36.3–.4 and R-39.2 cover HEAD, OPTIONS and PUT with headers, but the universal pre-routing scope of D-13 is not stated as a requirement (M2).
- **(c) PASS:** §5.2 and R-69 say “does not match for any normal client,” consistent with D-16.
- **(d) PASS:** §5.2 step 5 and IN-2 state no lockout, rate limit or failure log and operator choice for key strength; §16 is outside this check.
- **(e) FAIL:** §5.3 step 7 and R-28 title add the negligible recurrence qualification, but still assert a new URL and old 404 without conditioning on the draw; R-28.1 retains the same problem (M1).

The draft note records the round 2 changes. TRACE adds R-68 and R-69 and updates R-36/R-39; 69 requirement rows and the stated count are consistent by inspection. Changes outside the S4 sections in the requested diff are S5 material, not assessed. No other S4 movement beyond the ruling and addendum was identified by reading the diff.

## Findings

**MUST FIX — M1: acceptance criteria still mandate rejected absolute non-reuse.** R-28.1 says after a revoke, a new share returns “a url different from `u`, and `GET u` still answers `404`”; R-32.2 says after restart and sharing the reused ID, “`GET u` ... `404`” without constraining the random draw. D-5 chosen says a revoked value “could work again ... in the same process or after a restart” and retains live tokens only. A valid implementation can draw exactly the old value and fail both criteria. Specify in each example that the random source draws a value different from `u`, and qualify R-28 title and §5.3 step 7 similarly. Add an explicit forced retired-token collision case if desired to demonstrate the accepted exception, without requiring persistence. Align TRACE R-28. This is the unresolved criterion portion of round-1 M1.

**MUST FIX — M2: add the general D-13 rule to the requirement.** D-13 chosen says headers “are set before routing, for every request whose path is under `/share/`, whatever the method.” SPEC R-36 says only “Share responses carry ... directives,” with cases for GET, HEAD, OPTIONS and R-39.2 PUT. That wording can mean only matched share responses; the finite cases permit an implementation that omits the directives for another method or unmatched path. State explicitly in R-36 that all requests with a path under `/share/`, any method, receive the three headers set before routing; retain the examples and update TRACE R-36. Verify that malformed-path handling receives them too, as R-37.1 already expects.

**NOTE:** R-68.1 and R-69.1 are written as given/then bullet sets rather than a separate “when”, although they name startup and delete requests; this is a format issue, not a missing behavior. D-16's precise printable-ASCII rule remains in the cited entry; no validation behavior was run.

No product, records or other checker's files were changed. No install, test, runtime probe, network, gh or push was run.
