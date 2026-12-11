# S6 fix round 1: the supervisor's ruling

On sections 10, 11, 12, 14, 16 at records `c65afa7`, from `tsf/checks/S6/s6check/check.md` (6642d94: 1 MUST FIX, 11 SHOULD FIX) and `tsf/checks/S6/opus/check.md` (fd6aab5: no MUST FIX, 5 SHOULD FIX). Entries since the draft: D-19, D-20, D-21 (decision panel 2), and SPEC §6's preamble reworded for D-20.

1. **MUST FIX: no HTTPS as a risk** (s6check M-1; Opus S-2). Add a row to section 14. Without HTTPS at the boundary, the key (a header) and tokens (in the path) are readable on the network (A-5). The owner is the operator.
2. **Ownership and expiry risks** (s6check S-7; Opus S-3). Add two rows to section 14. Inside the boundary, anyone can share any note or revoke anyone's link (D-3, risk of option A). Links do not expire (D-6).
3. **CI is not a gate in this trial** (s6check S-6, S-8; Opus N-9). Add to section 14. CI runs only on pull requests and none are opened (FACTORY.md), so it is never run here. Both CI actions declare `using: node20`, and Node 20 reached end of life on 2026-04-30 (fetched by s6check). Add "run CI" to the user's steps in section 16.
4. **A Limits list** (s6check S-9). Add a plain list at the end of section 14: one process; memory only, lost on restart; no list or revoke-all route; no expiry; no lockout, rate limit or failure log (D-17); no pagination; JSON over 102,400 bytes refused; no timestamps; the frozen weaknesses (B05 as R-48/R-49, B13 as R-52, B14).
5. **Section 10's API notes** (s6check S-1; Opus N-1). JSON only. No versioning, CORS, pagination or rate limit. Unknown routes answer Express's default 404 HTML (frozen). A link reader's browser shows raw JSON. No logging or analytics service.
6. **Section 11, security** (s6check S-2; Opus S-1). Add these lines. Transport: an operator check, not measurable by the factory. The 102,400-byte limit, checked by test. No key in any response or output, checked by test plus review. CSRF and CORS: not applicable, because the app sets no cookies and serves no pages. The frozen weaknesses, named. The advisory re-check at build time: GitHub Advisory Database REST over all 68 locked name@version pairs, with a control query, dated, never `npm audit` or `gh`. The target is 0 known advisories at the build's date, or each one listed.
7. **Section 11, reliability and privacy** (s6check S-3, S-4). Reliability: no durability (A-4); the store is unbounded (LATER-5); two simultaneous `POST /notes/:id/share` for one note give one token, because handlers are synchronous (D-5, D-21), checked by test. Privacy: the app writes 0 bytes to disk and sends 0 to any outside service; there is no request log (checked by capturing the process output in a test); erasure is by delete or restart.
8. **Section 12, constraints** (s6check S-5). CI sets no `WORKSPACE_KEY` (`ci.yml` has no `env:`), so tests pass their own key to `makeApp` (D-20). The startup warning needs a test that spawns `node src/server.js` (R-10, R-68, R-69). `package.json` has no `engines` and no `license` field, and the repo has no licence file.
9. **Section 16, build needs** (Opus S-4; s6check S-10, S-11). Add rows:
   - `node:net`, for sending a header twice (R-5), because `fetch` cannot.
   - Fault injection through an injected link store or random source (D-20; R-38).
   - A spawned vetted `node src/server.js` with `PORT` and stdout/stderr capture (R-9, R-10, R-68, R-69).
   - The advisory re-check (item 6).
   - Use `<worktree name>` instead of Astra's own folder names, and list the test keys the criteria use.
   - Add to the user's steps: choose where the product runs and how it is kept running (a host and a process manager); check from outside that only `GET /share/...` is reachable publicly. Optionally set `NODE_ENV=production`, which hides stack pages on the old routes. That changes the frozen behaviour, so it is the user's choice, and the factory never sets it.
10. **Notes, applied where cheap** (Opus N-2, N-4, N-5, N-7, N-10, N-11; s6check notes). Review criteria are not tests. Bare `node --test` would also reach test-named files under `tsf/`, so none are put there. Never downgrade body-parser 1.20.9 or path-to-regexp 0.1.13 (exact fixes). The `Number()` id quirk. A restart in tests is a fresh `makeApp()`.

Change nothing outside sections 10, 11, 12, 14, 16. Second round at most.
