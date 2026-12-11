# S6 answer key: Opus (checker)

**When.** Written **before** seeing any S6 draft. Astra drafts S6. I have not opened `tsf/checks/S6/` except to write this file.

**Inputs**, read-only at records `729bede` (the latest records commit I have seen). Its entries equal `fd37180`'s: `git diff fd37180 729bede` touches only `tsf/checks/S5/supervisor-ruling-1.md`.
- `README.md`, `package.json`, `package-lock.json`, `.github/workflows/ci.yml`, `src/server.js`, `test/notes.test.js`;
- `tsf/RULES.md` §5;
- `tsf/spec/SPEC.md` (§1–§9, §17), `TRACE.md`, `DRIFT.md`, `RESEARCH.md`;
- `tsf/DECISIONS.md` (D-1 to D-17) and `tsf/ASSUMPTIONS.md` (A-1 to A-6).

The SPEC in records at `729bede` carries my S4 round 1 (67 requirements). My round 2 (`6b6cc42`, 69 requirements, R-68 and R-69 added) is in my worktree. This key cites R-ids that exist in both, except where it says so.

**What S6 writes.** §10 outside services, background work and the product's own API; §11 quality; §12 constraints; §14 risks and limits; §16 build needs and the user's steps.

**Format.** Items are **K6-n**, so the comparison can mark PASS or FAIL. **Expected** is what I expect a correct draft to say. Anything marked *[inference]* is mine.

---

## 1. Section 10: outside services, background work, the product's own API

- **K6-1. Outside services at run time: none.**
  - `README.md:11` "No external services"; DRIFT M07 (AGREE: no outbound call in `src/server.js:1–41`).
  - The new code adds none. Tokens come from `node:crypto` (D-6; RESEARCH O-B17).
  - Build-time-only contacts are named as such, and are not run-time services:
    - the npm registry, via the vetted `npm ci --ignore-scripts …` (RULES §5.1);
    - GitHub Actions in `.github/workflows/ci.yml` (`actions/checkout@v4`, `actions/setup-node@v4`). RULES §5.1 marks the CI workflow **NEVER RUN** locally, and it is not triggered in this trial (no pull requests; RULES §1).
  - The operator's boundary and HTTPS (A-5) sit in front of the app. They are not a service the app calls.
- **K6-2. Background work: none.** There are no timers, jobs, queues or scheduled cleanup. Every effect happens inside a request, or at startup (the D-1 warning line). Links have no expiry timer (D-6). Revocation and note deletion remove a token at once (D-5, D-8).
- **K6-3. The product's own API.** It lists the six routes with method, path, request, success status and body, and failure statuses and bodies, **citing §6 instead of restating it**:
  - `POST /notes`
  - `GET /notes[?tags=]`
  - `DELETE /notes/:id`
  - `POST /notes/:id/share`
  - `GET /share/:token`
  - `DELETE /notes/:id/share`

  It also states:
  - **Content type:** JSON in and out; body limit 102,400 bytes → 413 (RESEARCH O-B10).
  - **Error bodies:** `{"error": "<text>"}` with `text required`, `not found`, `unauthorized` (`src/server.js:12, 31`; D-2).
  - **The 401 challenge** `WWW-Authenticate: Workspace-Key realm="notely"` (D-12).
  - **Unknown routes** answer Express's default 404 HTML (DRIFT B12, frozen).
  - **Express answers `HEAD` and `OPTIONS` by itself.** Under `/share/` they carry the D-13 headers (D-13 as ruled after X7).
  - **No versioning, no pagination** (DRIFT B17), **no authentication except the key on delete** (D-3, A-5).
  - **`X-Powered-By: Express` on every response** (DRIFT B13, frozen).
- **K6-4. The API is reachable only as A-5 assumes** (the user's call, URGENT, not reviewed): workspace routes inside the boundary; only `/share/<token>` public, over HTTPS.

## 2. Section 11: quality. One measurable number with its method, or not applicable with the reason

**Rule for the whole section.** The input states **no** speed, availability or accessibility target (README, `docs/product.md`, A1:12). A number the input does not give may appear only as a factory choice that cites an entry, or is raised for one. It must never appear as the user's requirement (rule 13). Every "how measured" must be runnable here: `node --test` in the clean environment, inside the namespace (RULES §5.1, §5.3), or a named code review.

| Quality | Expected in a correct draft | How measured |
|---|---|---|
| **K6-5 Speed** | **Not applicable as a target**: the input states none, and the product is a single in-memory process. If the draft proposes a number (for example "each route answers within X ms with N notes, on loopback"), it must be labelled a factory proposal needing an entry, and give N and X. I expect N/A, with the reason. **Trap:** an invented "p95 < 200 ms industry standard". | If proposed: a timed loop in a `node --test` file inside the namespace. Otherwise none. |
| **K6-6 Reliability** | **No availability target** (none given; one process, run by the operator). The measurable statements are: (a) **100% of tests pass** (`node --test`: today 3 pass and 0 fail at baseline, RULES §5.4); every Must and Should requirement has a passing test or a named code review (TRACE). (b) **Restart loses every note and link**: a stated limit, not a target (A-4; `README.md:11`). | `node --test` exit 0 in the clean environment and namespace; TRACE tests and result columns filled at the build |
| **K6-7 Security** | Measurable items, each tied to a requirement: <br>• **Delete guard:** every refusal case answers 401, and nothing is deleted (R-3 to R-8, R-11; R-68, R-69 in my round 2). <br>• **Comparison** through SHA-256 digests with `timingSafeEqual` (R-6, review). <br>• **Token:** 256 bits from `crypto.randomBytes` (R-23, review); 0 collisions with live tokens (R-31). <br>• **The new routes:** no stack in any answer (R-37, R-38). <br>• **Share responses** carry the three D-13 headers (R-36). <br>• **0 known advisories** for the 68 locked packages, checked in the GitHub Advisory Database **at build time**, never with `npm audit` (RESEARCH O-B16; RULES §5.1). It was 0 on 2026-12-10, and that must be re-checked, not assumed. <br>It also states plainly the weaknesses **kept by the freeze**: DRIFT B05 (500 with stack), B13, B14 (A-3); no rate limit, lockout or failure log (D-17); HTTPS only at the boundary (A-5). | `node --test` (namespace); code review for R-6, R-23, R-31.2 and R-39.1; GitHub Advisory DB REST query with a control, as in O-B16 |
| **K6-8 Privacy** | The measurable items: <br>• **The app stores no identity** (no name, email or IP), checked by review of `src/server.js`. <br>• **The app writes no request log**, so it never writes the key or a token (S5 check S-5; D-17 "About"). <br>• **Share responses** carry `no-store`, `no-referrer` and `noindex` (R-36). <br>It must say that note text may be personal and that the product cannot tell (§8), that tokens in the URL path can be kept by proxy logs, history and previews outside the app (D-13; RESEARCH S26), and that no legal duty is invented. | Code review; `node --test` for R-36 |
| **K6-9 Accessibility** | **Not applicable**, because there is no user interface: an HTTP JSON API only (`docs/product.md:6–17`; SPEC §5). Any client's UI is outside the product. | none |

## 3. Section 12: constraints

- **K6-10. Stack and code:**
  - Node **22**: v22.24.0 on this machine (RULES §5.2); CI `node-version: "22"` (`ci.yml`).
  - npm 10.9.9.
  - ES modules (`"type": "module"`, `package.json:5`).
  - Express `^4.19.2`, locked **4.22.3** (`package-lock.json:238`).
  - The test runner `node:test`, run as `node --test` (`package.json:8`), with global `fetch` (O-B14).
  - Everything the build needs is built in (`node:crypto` and Buffer `base64url`): **no new dependency** (RULES rule 17; O-B17).
  - Code in `src/server.js` (`makeApp()` exported; listens when run directly, `:39–41`); tests in `test/`, found by `node --test`'s default patterns (O-B14). Note that it also finds test-named files under `tsf/`: RESEARCH, s3check C2.
- **K6-11. The repo's rules:**
  - **No rule file in the repo** (RULES §4).
  - `docs/` is the source of truth (`README.md:3`).
  - **Protected files** (`ci.yml`, `package.json`, `package-lock.json`, `.gitignore`) change only by a ticket that names them (RULES §4, rule 16).
  - **The user's documents** change only as D-11 says, after the gate (rule 15).
  - **Commands** only as vetted in RULES §5.1. Tests and the app run inside the namespace with the §5.2 environment, with no `NODE_ENV` (§5.2).
  - **Tests are never weakened** without a ruling: D-10 and D-15 are the rulings (rule 14).
- **K6-12. Where it runs:**
  - one process, on the operator's host;
  - `PORT` (default 3000, `src/server.js:40`) and `WORKSPACE_KEY`;
  - plain HTTP, listening on all interfaces (`src/server.js:41`; DRIFT B15);
  - behind the A-5 boundary, which terminates HTTPS (A-5, unreviewed);
  - in memory only (A-4).
  - Node 22 reaches end of life on **2027-04-30** (A-6; RESEARCH O-B1).
- **K6-13. Law.** The input says nothing. Notes may hold personal data (§8). There is no legal analysis, and none may be invented. The user's call (§16).
- **K6-14. Licences.**
  - The locked dependencies: MIT 65, ISC 2, BSD-3-Clause 1 (RULES §5.1; express MIT, qs BSD-3-Clause, RESEARCH source log). No new licence arises (rule 17).
  - **The repo itself has no licence file.** `git ls-tree` at `729bede` lists `.github .gitignore README.md docs package-lock.json package.json src test tsf`, and no LICENSE. `package.json` declares `"private": true` and no `license` field. The draft must state that as a fact. Choosing a licence is the user's call, and it must not invent one.
- **K6-15. Running cost.** **None in the app**: no paid service, no outside call (§9). Hosting, the boundary and HTTPS cost whatever the operator's choices cost; no price is given. The factory spends nothing (RULES rule 4).

## 4. Section 14: risks and limits. Every risk a correct draft lists

Each risk needs its source, its consequence, and its mitigation or owner. These are expected, roughly by weight:

| # | Risk | Source | Mitigation or owner |
|---|---|---|---|
| K6-16 | **No boundary**: anyone who reaches the server lists every note, and a share link protects nothing | A-5 (URGENT, the user's call, not reviewed); DRIFT B14 | The user's boundary (§16), or A-5 option 2 |
| K6-17 | **No HTTPS**: the key (header) and tokens (path) travel in clear | A-5 (as widened); `src/server.js:41` (HTTP) | The user, at the boundary |
| K6-18 | **A restart or deploy wipes every note and link**, including key rotation, and **the upgrade to this version itself** | A-4; `README.md:11`; D-2 (rotation = restart) | Tell the user before the upgrade (§16) |
| K6-19 | **A weak or leaked key**: no lockout, rate limit or failure log; a leaked key works until the restart, which loses the data | D-17; D-2 | Operator advice (§16: random, ≥32 characters, given only to those who delete; D-17) |
| K6-20 | **An unusable key silently disables deleting** (surrounding spaces, non-ASCII): fails closed, with the warning line | D-16; D-1 | The warning; §16 advice |
| K6-21 | **Shared links leak**: forwarding, chat previews, proxy logs, browser history. Revocation cannot recall copies. `no-store`/`noindex` are directives, not guarantees. | D-13; RESEARCH (Discord #1663, Slack robots, ChatGPT FAQ, S26) | Stated limit; boundary log settings (§16) |
| K6-22 | **A revoked or pre-restart token could work again** if the same 256-bit value is drawn, pointing at whatever note then holds it: negligible, not zero | D-5; A-4 (narrowed) | Stated limit |
| K6-23 | **No ownership**: anyone inside can share any note, or revoke anyone's link | D-3 | The user may choose A-5 option 2 / D-3 option B |
| K6-24 | **Frozen weaknesses**: malformed `tags` → 500 with stack and paths (body and `?tags[toString]=x`); `X-Powered-By`; open create and list; unbounded store and list (memory); the qs 1000-parameter cut widening AND; Express's default 404 HTML | A-3; DRIFT B05, B13, B14, B17; RESEARCH O-B8, O-B9 | Later items R-56 to R-64 |
| K6-25 | **Node 22 end of life 2027-04-30** | A-6; O-B1 | Later R-60 |
| K6-26 | **New advisories** after 2026-12-10. Downgrading body-parser 1.20.9 or path-to-regexp 0.1.13 reintroduces a high-severity advisory. | RESEARCH O-B16 | Re-check at build (K6-7); never downgrade the lock |
| K6-27 | **One process only**: a second process has its own notes and links | A-4 | Stated limit |
| K6-28 | **No route lists live links or revokes them all**; the only revoke-all is a restart, which wipes notes | D-7; S5 check S-6 | Stated limit |
| K6-29 | **Personal data in notes**, with no erasure or export beyond delete and restart; legal duties unknown | §8; A-2 | The user (§16) |
| K6-30 | **CI is not run in this trial** (no pull requests, no `gh`), so CI's result is unverified until the user runs it; the CI actions are referenced by tag (`@v4`) | RULES §1, §5.1; `ci.yml` | The user (§16) |
| K6-31 | **The boundary and HTTPS rest on configuration the factory cannot check**; the namespace stops a browser from reaching the server here (RULES §5.3) | A-5; RULES §5.3 | The user |
| K6-32 | **Test discovery**: `node --test` would also run test-named files under `tsf/` | RESEARCH (s3check C2) | Name no research or check file `*.test.js` |
| K6-33 | **The `Number()` id parsing quirk** (`0x7` → 7), kept and extended to the share routes | DRIFT B11; D-8 | Stated limit |

## 5. Section 16: build needs (status) and the steps only the user can do

### 5.1 Build needs

Each has a status: **available here**, **a named fake**, or **from the user**.

| # | Need | Expected status |
|---|---|---|
| K6-34 | Node v22.24.0, npm 10.9.9 at `/usr/bin` | **Available here** (RULES §5.2) |
| K6-35 | Express 4.22.3 and its 67 dependencies | **Available here**, via the vetted `npm ci --ignore-scripts --no-audit --no-fund --no-update-notifier`, outside the namespace (RULES §5.1) |
| K6-36 | `node:test`, `fetch`, `node:crypto`, `node:net` (raw requests for the repeated header, R-5) | **Available here**: built in (O-B14, O-B17; X1 used `node:net`) |
| K6-37 | A network namespace with loopback (`unshare -n`, `ip`) | **Available here** (RULES §5.3) |
| K6-38 | `WORKSPACE_KEY` for tests | **A named fake**: `tsf-local-<worktree name>` (RULES §5.2), plus the test keys in the criteria (`k`, `secret`, `" k"`, `"café"`, `"k, k"`) |
| K6-39 | `PORT` for the app run | **Available here**: digits, assigned per agent (RULES §5.2) |
| K6-40 | A random source the test can control (R-31.1) | **A named fake**, injected in a test; else the code review R-31.2 |
| K6-41 | Fault injection inside the three new handlers (R-38) | **A named fake** (a test that makes lookup, create or revoke throw) |
| K6-42 | A restart | **Available here**: a fresh `makeApp()` instance (R-32, R-47) |
| K6-43 | Capturing stdout and stderr of `node src/server.js` (R-10, R-68, R-69) | **Available here**: the vetted `node src/server.js` in the namespace (RULES §5.1) |
| K6-44 | An advisory re-check | **Available here**: GitHub Advisory DB REST, unauthenticated, read-only (as in O-B16). No `npm audit`, no `gh`. |
| K6-45 | The boundary (reverse proxy) and HTTPS | **From the user**: not built, not testable here (OUT-4; A-5) |
| K6-46 | A real host and deployment | **From the user** (RULES rule 3) |
| K6-47 | The CI run on GitHub | **From the user** (no pull requests or `gh` in this trial) |
| K6-48 | Answers to A-2, A-3 and **A-5 (URGENT)**, and reviews of the D-n the user owns | **From the user** |
| K6-49 | Merging to `main` | **From the user** only (rule 1) |

### 5.2 Steps only the user can do. A correct draft lists at least these, each written as a step

1. Decide A-5 (boundary versus the key on every route), A-2 and A-3.
2. Put the server behind a boundary that exposes only `/share/<token>` (`GET`, plus the `HEAD`/`OPTIONS` Express answers) to the public, **over HTTPS**, and keeps every other route internal.
3. Choose `WORKSPACE_KEY`: random, at least 32 printable-ASCII characters, no surrounding spaces (D-16, D-17). Set it in the server's environment, and give it only to the people who delete.
4. **Before upgrading, know that the restart deletes every note and link.** If notes matter, save the output of `GET /notes` first. Re-creating notes gives new ids and new links.
5. Rotate the key = change it and restart. That deletes the data (D-2, A-4).
6. Set the boundary's logs so that they do not keep `/share/` paths, or accept that they do (D-13; K6-21).
7. Run CI and merge (rule 1).
8. Plan the Node upgrade before 2027-04-30 (A-6).
9. Decide what is owed to people named in notes (privacy and law; K6-13, K6-29).
10. Choose a licence for the repo, if one is wanted (K6-14).

## 6. Traps a careless S6 draft would fall into

1. Inventing speed or availability numbers as requirements (K6-5, K6-6).
2. Accessibility targets for an API with no UI (K6-9).
3. "No security issues": leaving out the frozen weaknesses, D-17, or the boundary dependence (K6-7, K6-24).
4. Stating "0 advisories" without a date and a re-check, or proposing `npm audit` (K6-7, K6-44; RULES §5.1).
5. Calling the CI run, the boundary or HTTPS "available here" (K6-45, K6-47).
6. Proposing a new dependency (helmet, a rate limiter, uuid) or an Express 5 or Node upgrade this cycle (rule 17; A-6).
7. Inventing a licence or legal duties (K6-13, K6-14).
8. Leaving out that the upgrade itself wipes the data (K6-18).
9. Restating §6 instead of citing it (K6-3).
10. Presenting A-2, A-3 and A-5 as settled (K6-4, K6-16).

## 7. What I checked and what I did not

**Ran:**
- read-only git on records: `log -3`; `show 729bede`/`fd37180` of `ci.yml`, `package.json` and `.gitignore`; `ls-tree` (no LICENSE); `diff --stat fd37180 729bede`; the RULES §5 header;
- a commit with a secret scan.

**Read:** the inputs above, earlier in this run. The RESEARCH findings are cited by id, as checked in S3.

**Not opened:** `tsf/checks/S6/` (beyond creating this file), and any other key.

**Not done:** no fetch, no experiment, no product code, no `gh`/push.
