# S7 fix round 1: the supervisor's ruling

On section 13 at records `128fdc0`, from `tsf/checks/S7/s7check/check.md` (dc6eabb) and `tsf/checks/S7/astra/check.md` (813766d).

1. **MUST FIX: bare `/share` gets the headers** (s7check F1; Astra M1). R-36.5 and D-13 stand: headers go on every path under `/share/` and on no other path. Section 13 changes the pre-routing predicate to match the prefix `/share/`, with the slash, without regard to case. The bare `/share` and `/SHARE` then get Express's own 404 without the headers. Section 13.6 says this is to be confirmed by a test (R-36.5's review, plus a test for bare `/share`), not run in x9.
2. **MUST FIX: wrong method on a malformed new path** (s7check F2). Ruled as D-22, option A: the path belongs to the share feature, D-14 covers it, and the status stays 404. State it in 13.6 as an edge, citing D-22.
3. **Experiment claims** (Astra S1; s7check NOTE). Say exactly what x9 ran: the malformed JSON body, the decode errors, the injected GET throw, the controls. Label the oversized-body bypass and every case listed under "Not run" as reasoning to be checked by the candidate's tests. Also say which clean-environment variables the experiment set, or that it set fewer than RULES §5.2 names.
4. **Algorithm detail** (s7check F3; Astra N1). Keep the order of parts: the header middleware, the router, the parser, the old routes; and the guard's order, which is D-2's. Replace the step-by-step narration of create with responsibilities, referring to R-6, R-23, R-31 and D-5 for exact order.
5. **The injected link store** (Astra S2). One per-instance link-store boundary owns both indexes. The default is fresh per `makeApp`. Do not claim consistency if an injected store throws partway; say only what the tests check (R-38).
6. **D-5 recurrence** (Astra S3). Add D-5's sentence: only currently live collisions are drawn again; a forgotten value can be drawn again, negligibly but not impossibly.
7. **Port race** (s7check F4; Astra S4). Picking a port by binding and closing is best effort. Startup tests run one at a time, and a failed bind is retried once with a new port. Do not say the race cannot happen.
8. **The HMAC claim** (s7check F5). It could open a different note with a persistent signing secret and a reused id. Keep the other objections (R-23.1, D-5).
9. **Alternatives for the remaining choices** (Astra S5). Keep only the key's digest, not the raw key held in memory. A chosen free port, not a fixed one, because fixed ports collide. An injected store, not global monkeypatching or a public fault switch.

Change nothing outside section 13. Second round at most.
