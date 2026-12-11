# S6 delta check, round 1: Opus

**What I read, read-only in the records worktree:**
- `tsf/checks/S6/supervisor-ruling-1.md` (10 items);
- `tsf/checks/S6/astra/draft-note.md` ("Fix round 1");
- `git diff c65afa7 12e7a47 -- tsf/spec/SPEC.md`.

**Scope.** I verify §10, §11, §12, §14 and §16 only. `N:` quotes the new text at `12e7a47`.

**Outside §10–§16.** The diff has one other hunk: §6's preamble sentence on "a server started with `WORKSPACE_KEY=k`". That is the supervisor's D-20 rewording (commit `7c70292`), not part of this draft, so it is not judged here. Nothing else outside §10–§16 changed. §13 is still the heading at `12e7a47`; my §13 (`107e271`) is not spliced yet.

---

## 1. Ruling items

| # | Ruling item | Verdict | Evidence |
|---|---|---|---|
| 1 | **No HTTPS as a risk** (MUST FIX) | **PASS** | New §14 row: "No HTTPS at the boundary \| The app speaks plain HTTP (`src/server.js:41`); without HTTPS the key in a header and tokens in paths are readable on the network (A-5). \| **User/operator** provides and verifies transport". |
| 2 | Ownership and expiry risks | **PASS** | §14: "No ownership of notes or links \| Even inside a correctly configured boundary, any caller can publish any note or revoke another caller's link (D-3, option A)" and "Links do not expire \| … live until revocation, note deletion or restart (D-6)". |
| 3 | CI is not a gate; actions on node20; "run CI" step | **PASS** | §14 row "CI is not a gate here", with node20 and Node 20's end of life, fetched by s6check and attributed. §16 step 6: "**Run CI in the user's environment**". **[fetched] by me today** (2026-12-11T00:39Z, HTTP 200): `actions/checkout` v4 `action.yml:116` reads `using: node20`; `actions/setup-node` v4 `action.yml:40` reads `using: 'node20'`. My S3 copy of the Node release `schedule.json` has `v20 end 2026-04-30`. **The claim holds.** |
| 4 | A "Limits" list at the end of §14 | **PASS** | §14 "### Limits": one process and memory only; no list or revoke-all route; no expiry; no lockout, rate limit or failure log (D-17); no pagination; the 102,401-byte body refused (R-51); no timestamps; the frozen weaknesses B05 (R-48/R-49), B13 (R-52), B14; plus `Number()` (B11; R-13/R-34) and "do not downgrade" (O-B16). |
| 5 | §10 API notes | **PASS** | §10 now says: "The API uses JSON; a browser opening a link receives raw JSON … No API versioning, CORS policy, pagination, rate limiter, logging, analytics or error-tracking service … Unknown routes retain Express's default 404 HTML (DRIFT B12)." It also adds the D-13 case point ("without regard to case (including `/SHARE/`)"), matching D-13 at `39176c1`. |
| 6 | §11 security lines and the advisory method | **PASS** | The Security row now has:<br>• the 102,401 → 413 check (R-51);<br>• "Test and review that the key is neither returned nor written … do not mistake output capture alone for a proof";<br>• "HTTPS transport is checked by the operator, not measurable by this factory";<br>• CSRF and CORS not applicable, with the right caveat ("absence of CORS headers does not prevent requests to the open API");<br>• the frozen weaknesses named.<br>The paragraph after the table gives the method: all 68 `name@version` pairs via the GitHub Advisory DB REST endpoint, unauthenticated and read-only, dated, with a control, never `npm audit` or `gh`. "Target 0 matching known advisories on the build date, or list each match", and unverified if it cannot be run. |
| 7 | §11 reliability and privacy | **PASS** | Reliability: no durable storage (A-4); unbounded store (LATER-5); "Two simultaneous share POSTs for one note return one token: test this under D-5/D-21's synchronous handlers". Privacy: "0 bytes of note data to disk and sends 0 bytes to outside services … no request log; capture process output in a test and review logging paths … Erasure … by note delete or restart". |
| 8 | §12 constraints | **PASS** | New bullet "**Tests and CI.**": "`ci.yml` provides no `WORKSPACE_KEY`; tests pass test keys to `makeApp` explicitly (D-20). Startup-warning criteria R-9/R-10/R-68/R-69 require spawning the vetted `node src/server.js` … digits-only `PORT` and captured streams". The Licences bullet adds "`private: true` and has no `engines` field". |
| 9 | §16 build needs and user steps | **PASS** | New rows: "Raw repeated HTTP headers" (`node:net`, R-5); "Share error injection" (a test-supplied link store or random source, R-38, "no public fault switch"); "Startup process and output" (a spawned `node src/server.js`, `PORT`, stdout/stderr); "Restart" (a fresh `makeApp()`); "Advisory re-check". The HOME and key rows now use `<worktree name>`, and list the test keys `k`, `secret`, `" k"`, `"café"`, `"k, k"`, empty, unset. The `PORT` row adds the spawned-process need. Step 2 adds "Choose a host and process manager" and "Check from outside that only `GET /share/...` is publicly reachable". Step 6 makes `NODE_ENV=production` the user's own choice, never the factory's. |
| 10 | Notes, where cheap | **PASS** | Review criteria are not tests (§11 reliability); `tsf/` test discovery (§12); never downgrade (§14 Limits); `Number()` (§14 Limits); a restart is a fresh `makeApp()` (§12, §16). |

## 2. My S6 items (check `fd6aab5`)

| Item | Verdict | Where |
|---|---|---|
| S-1 Advisory re-check, and frozen weaknesses in Security | **PASS** | ruling 6 |
| S-2 No HTTPS | **PASS** | ruling 1 |
| S-3 No ownership | **PASS** | ruling 2 |
| S-4 Three build needs, and the `PORT` amendment | **PASS** | ruling 9 |
| S-5 Worktree-neutral paths and keys | **PASS** | ruling 9 |
| N-1, N-2, N-4, N-6 to N-11 | **PASS** | rulings 3, 4, 5, 7, 8, 10 |
| N-3 (the npm ci evidence), N-5 (no rule file, no `NODE_ENV`, test rulings) | not applied | Not in the ruling ("where cheap"); acceptable. |

## 3. Did anything else in §10–§16 move?

Every changed line maps to an item above:
- §10, the third paragraph (5);
- §11: the Reliability, Security and Privacy rows, and the paragraph after the table (6, 7, 10);
- §12: the new "Tests and CI" bullet and the Licences bullet (8);
- §14: four new rows (1, 2, 3), the edited "Malformed share paths" row (see N-1 below), and the new Limits list (4, 10);
- §16: new rows and edited rows, steps 2 and 6, and the renumbered step 7 (9).

Nothing else moved. The Speed and Accessibility rows, the remaining §12 bullets and the other §14 rows are byte-identical.

## 4. Defects

**MUST FIX:** none.

**SHOULD FIX:** none.

**NOTE.**

- **N-1. §14, row "Malformed share paths and route errors": stale once §13 is spliced.**
  - The row now says that D-21 "requires a throwaway experiment on Express error/OPTIONS behavior before section 13 is final … **supervisor** resolves D-21 if the experiment fails."
  - The experiment has since run and passed. It is recorded in `tsf/checks/S7/opus/experiment.md`, and §13.6 of my S7 commit `107e271` carries it: the router's terminal handler received the `URIError` for all four `/…%E0%A4%A…` requests and a thrown handler error; the old routes kept their 400 and 500 pages.
  - **Fix when §13 is spliced:** replace that sentence with "D-21 A was confirmed by a throwaway experiment (`tsf/checks/S7/opus/experiment.md`; SPEC §13.6)", and drop "supervisor resolves D-21 if the experiment fails".
- **N-2. §11, Reliability, "Two simultaneous share POSTs for one note return one token: test this".** This is a sound check, but no §6 criterion carries it. R-27 covers a second POST in sequence, not two at once. If the test is wanted, its id should come from §6 or §15, so that TRACE can point at it. **Fix (optional):** in §15, name it as an extra check under R-27 (D-5, D-21).
- **N-3. §16, row "Startup process and output".** It says "availability of this future candidate has not been executed in S6". That is true, but the vetted command and a spawned process in the namespace are already proven in this trial: my S3 X2/X3 started `node src/server.js` with `PORT` inside `unshare -n` and probed it. **Fix (optional):** add "(the vetted command ran in the namespace in S3, X2/X3)".

## 5. Checked / not checked

**Ran:**
- read-only `git -C records show` of the ruling and the draft note, and `diff c65afa7 12e7a47 -- tsf/spec/SPEC.md`;
- `curl` of the two `action.yml` files (HTTP 200) and `grep` for `using:`;
- a `python3 -I` read of my S3 copy of `schedule.json`;
- a commit with a secret scan.

**Not checked:**
- s6check's check, beyond the ruling;
- whether `actions/checkout` and `actions/setup-node` have later major versions on another runtime (not needed: CI is unchanged and not run here).

**Not done:** no write to records, no fixes, no `gh`/push, no product code.
