# S8 fix round 1: the supervisor's ruling

On section 15 at records `01d29e8`, from `tsf/checks/S8/s8check/check.md` (59f00af: 2 MUST FIX, 12 SHOULD FIX) and `tsf/checks/S8/opus/check.md` (75fc053: no MUST FIX, 2 SHOULD FIX). Since the draft, section 13 changed: the R-36.5 predicate is corrected, and the startup tests use assigned ports (13.5). Astra's own S7 delta noted two candidate tests for section 15.

1. **MUST FIX: what "pass" means** (s8check MUST 1). Done requires all of these. The `node --test` summary shows fail 0, cancelled 0, skipped 0 and todo 0. The files run are exactly `test/*.test.js`. The recorded test names contain every criterion id that section 15.2 maps to a test, and an agent who did not write the tests checks that.
2. **MUST FIX: the tests fail on today's code** (s8check MUST 2; section 1). Done includes running the candidate's new tests against the baseline `src/server.js` (6483897) and recording which fail and which pass. The expectation: the tests of the three changes fail, and the freeze tests pass. The expected list is reasoned, and the run confirms it. Any difference is examined, not ignored.
3. **The §11 checks mapped** (Opus S-1; Astra's S7 note). Add rows to 15.2:
   - Two simultaneous `POST /notes/:id/share` for one note give 201 and 200 with one url, recorded under R-27.
   - An oversized body (over 102,400 bytes) on `POST /notes/1/share` gives the normal share answer, not 413, with `POST /notes` as the control.
   - The key is never output: process output captured, plus review.
   - No request log, nothing written to disk, nothing sent outside: process output captured, plus review.
   Prior throwaways (x10) are evidence of the approach, not of the candidate.
4. **Independence** (Opus S-2; s8check). Reviews and checks are made by agents other than the one who built the code (rule 18).
5. **Port** (s8check). As section 13.5 now says: assigned fixed ports below the ephemeral range, used by one startup test at a time, inside the run's own namespace. A failed bind is a test failure.
6. **Extra tests beyond the criteria** (s8check):
   - **Duplicate stored tags.** A note stored as `["a","a"]` must not match `?tags=a,b`.
   - **R-35.1.** Assert that the alias decodes to the same bytes before checking that it gives 404.
   - **R-23.2.** Use a recording random source that shows 32 bytes are requested; the production default is checked by review.
   - **D-16's key set.** Boundary tests through `makeApp({key})`: a key with an inner space works; leading or trailing space, a character below 0x21 or above 0x7E, and an empty key are unusable.
   - **R-28.** "Not remembered" is checked by review of the link store: no revoked record is kept.
7. **R-31.2** is a plain review (section 11, 13.5). Make section 15 say the same.
8. **R-36.5 wording.** Remove "is being corrected". Section 13 is corrected.
9. **The demonstration** (s8check; Opus N-4).
   - Add a keyless start that shows the D-1 line, and a 401 with its body and challenge.
   - Name the client: a small Node script using `fetch`, written in a temporary folder outside the repo and run inside the same `sh -c` in the namespace. It is not a repo command.
   - Say where the transcript is filed: `tsf/build/` at B5.
   - Done requires that the demonstration ran.
10. **Protected files and documents.** Name the commands. `git diff --exit-code <baseline> <candidate> -- .github package.json package-lock.json .gitignore` must exit 0, unless a ticket names the file. D-11's two documents are checked by diff against the wording D-11 gives.
11. **The unverified table** (s8check; Opus N-6). Make the boundary row concrete, as checks the operator makes:
    - `GET /notes` is refused from outside;
    - `/share/<token>` works from outside;
    - the three headers survive the proxy;
    - HTTPS is on.
    Add rows for the real effect of the directives on caches and crawlers, for proxy, TLS and HTTP/2 behaviour (not established), and for CI running bare `npm ci` (never run in this trial).
12. **The advisory re-check** (s8check note). It is a fetch by the supervisor from the GitHub Advisory Database REST API, not a repo command. It is recorded and dated.
13. **Notes, applied.** Destroy raw sockets so test files end. Read the child's output to its end for "exactly one line". Give R-31.1 a concrete source sequence. Add negative header paths (`/sharex`, `GET /notes`, `POST /notes/1/share`). Stacks on stderr are expected for R-48, R-49 and R-38.4. R-51: exactly 102,401 bytes, with 102,400 as a control. Repeat the `*server.js` rule. R-53 is byte-identical by diff. Cut the contradictory sentence in 15.1 I.

Change nothing outside section 15. Second round at most.
