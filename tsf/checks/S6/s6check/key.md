# S6 answer key (s6check), written before reading the draft

Written 2026-12-11 by s6check, from the inputs only (README.md, docs/product.md, src/server.js, test/notes.test.js, package.json, package-lock.json, .github/workflows/ci.yml, tsf/RULES.md, the A1 answer, SPEC sections 1, 2, 4, 5, 6, 17, TRACE, DRIFT, RESEARCH, DECISIONS, ASSUMPTIONS). I did not open `tsf/checks/` other than writing this file, and there is no S6 draft in my tree.

**How to read the labels.** **[ran]** I executed it today. **[fetched]** I read the source's own page today (2026-12-11, about 00:15Z). **[read]** I read a file in this worktree. **[reasoned]** my inference, not run. **[unverified]** I could not check it. Where I give a number for a quality target, it is *my expected number*, not the user's: the input names none (README.md and docs/product.md contain no speed, uptime, size or privacy figure). A correct draft must therefore **choose** each number, mark it as a decision or assumption in `tsf/DECISIONS.md` / `tsf/ASSUMPTIONS.md` (RULES rule 13: never present an invention as the user's wish) and say whose call it is. A draft that gives a number with no such record, or states one as the user's, fails. A draft whose numbers differ from mine is fine if each is measurable and justified; the **method** and the **record** matter more than the digit.

## 0. Facts the five sections rest on (each with where I found it)

| # | Fact | Where | How I know |
|---|---|---|---|
| F-1 | The product is one Express 4 file with 3 routes today; ES modules; `makeApp()` is exported; it listens only when `process.argv[1]` ends in `server.js` | `src/server.js:1-41`, `package.json:5` (`"type": "module"`) | [read] |
| F-2 | The only runtime dependency is `express ^4.19.2`; locked to 4.22.3; 68 packages, MIT 65, ISC 2, BSD-3-Clause 1; none has an install script | `package.json:10-12`, `package-lock.json`, RULES 5.1 | [read]; counts from RULES (not recomputed) |
| F-3 | `package.json` has **no `engines` and no `license` field**; no LICENSE file; no linter, formatter, build step, TypeScript, Dockerfile, Makefile, env file, example env file | `package.json` (all 14 lines), `git ls-files` outside `tsf/` lists only: `.github/workflows/ci.yml`, `.gitignore`, `README.md`, `docs/product.md`, `package-lock.json`, `package.json`, `src/server.js`, `test/notes.test.js` | [ran] `git ls-files`; [read] |
| F-4 | `.gitignore` holds one line, `node_modules/` | `.gitignore:1` | [ran] `cat` |
| F-5 | The server listens on all interfaces (`listen(port)` with no host) and reads only `PORT` today, default 3000 | `src/server.js:40-41`; DRIFT B15 | [read] |
| F-6 | CI: workflow `check`, job `test`, trigger `pull_request` **only**, `permissions: contents: read`, `ubuntu-latest`, `actions/checkout@v4`, `actions/setup-node@v4` with `node-version: "22"`, then bare `npm ci` and `npm test`; **no `env:`, so no `WORKSPACE_KEY` is set in CI** | `.github/workflows/ci.yml:1-15` | [read] |
| F-7 | Both actions run on the `node20` runtime: `runs: using: node20` in `actions/checkout@v4/action.yml` and `using: 'node20'` in `actions/setup-node@v4/action.yml` | raw.githubusercontent.com `actions/checkout/v4/action.yml`, `actions/setup-node/v4/action.yml` | [fetched] today |
| F-8 | Node 20 ended life on 2026-04-30; Node 22 ("Jod") is in Maintenance LTS and ends **2027-04-30**; Node 24 ends 2028-04-30; Node 26 ("Lithium") is Active LTS, ends 2029-04-30. 2026-12-11 to 2027-04-30 is **140 days** (about 4.6 months) | `https://raw.githubusercontent.com/nodejs/Release/main/schedule.json` (`v20.end` 2026-04-30; `v22.end` 2027-04-30; `v24.end` 2028-04-30; `v26.end` 2029-04-30) | [fetched] today; day count [reasoned] |
| F-9 | npm `express` `dist-tags`: `latest-4` = 4.22.3, `latest` = 5.3.0; 4.22.3 published 2026-09-14T06:46:38Z. So the locked Express is the newest 4.x | `https://registry.npmjs.org/express` | [fetched] today |
| F-10 | `ubuntu-latest` is Ubuntu 26.04 today (runner-images README: "`ubuntu-latest` or `ubuntu-26.04`") | `https://raw.githubusercontent.com/actions/runner-images/main/README.md` | [fetched] today |
| F-11 | Express 4's default error handler prints the stack and absolute paths unless `NODE_ENV=production`; the factory's clean environment sets no `NODE_ENV` | RESEARCH O-B8 (S15, S21, S22 fetched; X1-X3 ran, per RESEARCH); RULES 5.2 | RESEARCH's own claims; I did not re-run |
| F-12 | `express.json()` limit is 100kb = 102,400 bytes (102,400 gives 200, 102,401 gives 413) | RESEARCH O-B10 (S17 fetched, X1 ran, per RESEARCH) | not re-run by me |
| F-13 | 0 published advisories on any of the 68 locked packages at 2026-12-10T23:44Z; `body-parser 1.20.9` and `path-to-regexp 0.1.13` are the exact fix releases of two 2026 high-severity advisories | RESEARCH O-B16 (GitHub Advisory Database REST endpoint) | not re-run by me; I note the date is one day old |
| F-14 | `qs` stops at 1000 parameters, so `?tags=` repeated 1001 times silently drops one | RESEARCH O-B9; A-3 | not re-run |
| F-15 | This machine: Linux 6.8, 4 CPUs, 7,941 MB RAM (4,437 MB free), 47 GB free on `/`; `node` v22.24.0 and `npm` 10.9.9 at `/usr/bin`; `unshare`, `ip`, `curl`, `openssl` present | | [ran] `node --version`, `npm --version`, `nproc`, `free -m`, `df -h`, `which` (clean `PATH`) |
| F-16 | **No browser and no browser-test tool on this machine:** `which chromium chromium-browser google-chrome firefox playwright` printed nothing; `~/.cache/ms-playwright` does not exist | | [ran] today. (`traycer-browser`, the Traycer in-app browser, exists as a tool of the agent harness, but it is not a test dependency of the repo and RULES 5.3 says a browser outside the namespace cannot reach a server inside it.) |
| F-17 | WCAG 2.2 is a W3C Recommendation dated 12 December 2024 | `https://www.w3.org/TR/WCAG22/` | [fetched] today. I did not look for a later version; the page shows no "superseded" notice |
| F-18 | Baseline: install exit 0 (68 packages); `node --test` 3 pass, 0 fail at `6483897` | RULES 5.4 | quoted; I did **not** run install or tests (nothing was needed to write a key, and `npm ci` needs the outside network) |
| F-19 | The GitHub Actions deprecation schedule for `node20` actions: I fetched `github.blog/changelog/2025-09-19-deprecation-of-node-20-on-github-actions-runners/` and my text extraction returned nothing usable | | **[unverified]**. A correct draft either fetches the real page today or says "not established" |

## 1. Section 10: outside services and background work

### 1.1 What it must say
The honest answer for most of this section is "none", and each "none" must be **stated, located and tied to its evidence**, not left blank. A draft that is silent, or that invents a service, fails.

| Question | Correct answer | Evidence a draft should quote |
|---|---|---|
| Which outside services does the running product call? | **None.** No HTTP client, no SDK, no database driver; the only import is `express` | `README.md:11` "No external services"; `src/server.js:1` (only import); DRIFT M07 |
| Does it send anything out? What? | Nothing. The server only answers requests. The request body (note text, tags), the `X-Workspace-Key` header and the token in a path come *in* | `src/server.js:5-34` |
| What happens when an outside service is down? | Not applicable to the running product: it has none. The draft must **say that**, and must then list the things that *can* be down and what each does (1.2) | |
| Webhooks (in or out)? | **None**, in neither direction. Say "not built, not asked for" | `docs/product.md:5-17` has no webhook |
| Background jobs, schedulers, timers, queues? | **None.** No `setInterval`/`setTimeout`/cron/worker; no expiry sweeper (D-6: no expiry); token cleanup happens inline when a note is deleted (D-8) | `src/server.js` (no timer); D-6, D-8 |
| Notifications (email, push, chat)? | **None.** Including: nobody is told when a link is created, opened, or revoked. State it as a limit (14) | |
| Storage service / database / cache? | **None.** One in-memory array, plus (new) one in-memory token map, both lost on restart | `src/server.js:6-7`; A-4; RULES 5.5 |
| Logging/analytics/error-tracking service? | **None.** The only output is `notely on :<port>` to standard output (`src/server.js:41`) and, new under D-1/D-16, one warning line to standard error; Express writes error stacks to standard error | `src/server.js:41`; D-1; RESEARCH O-B8 (S21 `:647`) |
| The product's **own API** | See 1.3 | |

### 1.2 Services that surround the product (the draft should list them, because they are "outside" even though the code does not call them)
Each with *what is sent*, *what comes back*, *what happens when it is down*:

| Service | Used by | What is sent / returned | When it is down |
|---|---|---|---|
| **npm registry** (`registry.npmjs.org`) | `npm ci` at build, test and CI time | Request for the 68 locked tarballs (read-only, no login); tarballs come back | Install fails, so no build or test; the **running** product is unaffected once installed. In the factory, `npm ci` runs *outside* the network namespace; tests run inside it (RULES 5.1, 5.3) |
| **GitHub Actions** (`actions/checkout@v4`, `actions/setup-node@v4`, the `ubuntu-latest` runner) | CI workflow `check`, on pull requests only | Source checkout; Node 22 download; runs `npm ci`, `npm test` | CI does not run. In this trial it **never runs**: no pull request is opened (RULES 1) and the workflow is NEVER RUN locally (RULES 5.1). Say that CI is therefore **not a gate in this trial** |
| **GitHub Advisory Database** | The factory's research (O-B16); no code | Package@version pairs; advisory list | Research only. Note `npm audit` is **forbidden** (RULES 5.1: it submits to a live service) so the "no known advisories" check cannot be a build step; it is a dated statement |
| **The operator's reverse proxy / firewall / HTTPS terminator** | A-5 boundary (the only thing that keeps `GET /notes` away from link readers) | Forwards only `GET /share/<token>` to the server; terminates TLS | If it is **down**: public links unreachable; workspace callers may also lose access depending on how they reach the server. If it is **misconfigured** or absent: every note is readable by anyone holding a link (A-5 "Why it matters"); key and token travel in clear text. The factory neither builds nor tests it (OUT-4, RULES rule 3), so the draft must say it is **an outside piece with no test of ours** |
| **TLS certificate authority** | Same boundary | Certificate | Certificate expiry makes browsers refuse the link: an operator duty (section 16). Name no CA: that is the user's choice |
| **Where the process runs** (host, process manager) | Operator | Restarts it | Any restart empties the store (README.md:11; A-4). Restart policy is the operator's |

### 1.3 The product's own API (the draft must tabulate all of it)
Six routes after this cycle, **each with who may call, what it takes, what it returns, and the failures**, by reference to section 6:

| Route | Call needs | Success | Failures (as built or ruled) | Req |
|---|---|---|---|---|
| `POST /notes` | JSON `{text, tags?}`, no key | `201 {id,text,tags}` | 400 `{"error":"text required"}`; 413 over 100kb; 400 HTML on malformed JSON (DRIFT B04); 500 with stack if `tags` is not an array (B05, kept) | R-23 |
| `GET /notes[?tags=a,b]` | none | `200` array, newest first; AND match | 500 with stack if `tags[...]` is an object (kept, LATER-1) | R-8, R-9, R-24 |
| `DELETE /notes/:id` | `X-Workspace-Key` | `204` empty | 401 `{"error":"unauthorized"}` + `WWW-Authenticate: Workspace-Key realm="notely"` (before the lookup); 404 only with the right key | R-1 to R-7 |
| `POST /notes/:id/share` | none (D-3 A) | `201 {"url":"/share/<43 chars>"}`; `200` same url if one is live | 404 | R-10, R-15, R-16 |
| `GET /share/:token` | the token | `200 {id,text,tags}` + three headers | 404 `{"error":"not found"}` for every non-working case, including undecodable paths | R-12 to R-14, R-18 to R-22 |
| `DELETE /notes/:id/share` | none (D-3 A) | `204` | 404 | R-14, R-16 |

Also expected: **format** (JSON in, JSON out; `Content-Type: application/json; charset=utf-8` from `res.json`); **no versioning, no CORS headers, no pagination, no rate limit, no API key beyond the delete key**; unknown routes return Express's HTML 404 page (DRIFT B12); the link reader's browser shows **raw JSON**, there is no HTML page (D-7: the note as `{id,text,tags}`). A good draft says that last point outright, because a person opening a share link will see JSON and the draft's "accessibility: not applicable" depends on it (3.5).

### 1.4 Traps in section 10
- Writing "webhook" or "notification" requirements the input never asks for: **invented scope** (OUT list).
- Listing `PUBLIC_BASE_URL` or any new setting as part of the API: D-4 chose a path, no new setting.
- Treating the GitHub CI as a live check for this trial.
- Saying the share link is "sent" by the product: the caller sends it by some outside means (5.3 step 5). The product sends nothing.

## 2. Section 11: quality, each a number and how it is measured, or "not applicable" with the reason

Rule for the whole section: every row has **target, method, where measured (this machine / CI / operator), who decides**. A target the factory cannot measure must say so, and must not be reported as met. Numbers below are mine and labelled **[my number]**.

### 2.1 Speed
The product is in-memory and tiny, so latency is dominated by Node and the loopback, not by the code.

| Target [my number] | Method |
|---|---|
| Each of the 6 routes answers in **p95 ≤ 50 ms** and **max ≤ 250 ms** with 1,000 notes in the store, on loopback, on this machine (4 CPUs, F-15) | A throwaway script (not committed, RULES rule 12, or a test with a generous bound): 1,000 sequential requests per route, `performance.now()` around `fetch`, sorted, p95 read off. Run inside the namespace with `node` only. State the machine; state that it is **not** the user's production host |
| `GET /notes` with 10,000 notes of 1 kB: **p95 ≤ 250 ms** | Same. This is the only O(n) route (copy + reverse + JSON), and the one that can be slow: the draft must name it |
| `GET /share/:token` and `DELETE /notes/:id/share` do not slow down as links grow: constant-time lookup in a map, **p95 ≤ 50 ms** with 10,000 live links | Same, [reasoned] from "token looked up as the exact string, the key of an in-memory map" (D-6) |
| Start-up: from `node src/server.js` to the line `notely on :<port>` in **≤ 2 s** | Spawn the server, time to first stdout line |
| Expected load: **≤ 50 requests per second** sustained, one process, no errors | Stated as an *assumption about use* (no input gives load); verified with a short loop. The product is single-threaded; throughput is not a promise beyond that |

Not stated by the input; a draft that says "fast" without a number fails. A draft that **declares** the figures as assumptions needing the user's confirmation (whose call: user, because the load is a fact only the user has) is right.

### 2.2 Reliability
| Target | Method / reason |
|---|---|
| **Availability: no number is promised by the product.** Reason: one process, in memory, no supervisor, no health route, and the host is the operator's (A-5; README.md:11). Any uptime figure (99.9%, etc.) is **the operator's**, and a draft that gives one as the product's has invented it | N/A with reason |
| **Data durability: none by design.** 100% of notes and links are lost on every restart, crash or redeploy. Target: this is **tested** (R-21) and **stated to the user** | R-21.1 test (fresh `makeApp()` gives 404 on an old url); README:11 |
| **No stack, no file path** in any response of the three new routes under malformed input: **0 of N** responses, N ≥ 20 fuzzed paths (`%E0%A4%A`, `%00`, 10 kB token, empty, `..`, unicode, double-encoded) and bodies | R-20; a loop of requests, assert on body (no `"    at "`, no `/root/`, no `file://`) |
| **Process stays up** after any single bad request: **0** crashes in a 1,000-request fuzz run of all six routes | Run in the namespace; assert the next `GET /notes` still answers 200 |
| **Concurrency:** two simultaneous `POST /notes/1/share` give **one** token (both responses carry the same url; one is `201`, one `200`). This holds only if the handler has no `await` between the check and the insert, and uses the synchronous `crypto.randomBytes(32)` | Test with `Promise.all` of 2-20 requests; [reasoned] from Node's single thread. This is the sort of thing the draft should flag for the tech plan |
| **Ids**: unique within a process; restart reuses 1,2,3 (DRIFT B09), so a token can never be matched to a different note because links die with the process (A-4) | R-21 |
| **Recovery**: recovery time = restart time (≤ 2 s, 2.1); recovery point = **empty** (no backup, no export is possible: nothing is persisted) | N/A for backups, with this reason |
| **Graceful shutdown**: no `SIGTERM` handler exists; Node ends the process; in-flight requests are cut. Not applicable: there is nothing to flush | N/A with reason |
| **Memory**: heap after 10,000 notes of 1 kB and 10,000 links stays **≤ 100 MB** [my number]; the real ceiling is unbounded (B17, LATER-5): a note may be up to 100kb (F-12), so 10,000 notes at 100kb is about 1 GB, more than this machine can spare | `process.memoryUsage().heapUsed` before/after; plus the **bound is stated as absent** |
| **Server restarts after the key changes**: rotation = restart = total data loss (5.2 step 4). This is reliability and must appear here and in 14 | |

### 2.3 Security (the heart of the stage; the product holds one secret and publishes notes)
| Target [my number where needed] | Method |
|---|---|
| **0 of ≥ 8** delete attempts without the right key succeed: no header; empty header; wrong key; wrong key of other length; same length other case; header sent twice (`k, k`); key unset + no header; key empty + empty header. Each: `401`, note still listed | R-2 to R-4 tests; matrix runs on every `node --test` |
| Key comparison is constant-time: both sides SHA-256 hashed, then `crypto.timingSafeEqual` (D-2) | **Code review**, not a timing test. A timing measurement over loopback is noisy and would be flaky; a draft that sets "timing variance < X ns" as a pass/fail test is wrong. Say it is a review item |
| A key the header can never carry (surrounding spaces, characters outside printable ASCII 0x21-0x7E) is treated as unset: the D-1 line, and 401 on all deletes (D-16) | R-4/R-5 style tests; the latin1 fact (`café` → `cafÃ©`) was ran by s5check per D-16 (I did not re-run) |
| **Token: 256 bits**: 32 bytes from `crypto.randomBytes`, 43 base64url characters; **0 repeats in 100** (R-11.1); not derived from id or time. Chance of guessing a live token: 2⁻²⁵⁶ per try, so even 10⁹ tries per second for the age of the universe gives no practical chance. Say "negligible, not zero" (D-5 wording) | R-11 test + review of the line that makes the token |
| **Key strength is not enforced by the code**: the tests use `k`. The draft should give the **operator** a minimum, e.g. **≥ 32 random characters (about 190 bits with base64)**, generated by a CSPRNG (`openssl rand -base64 32` works; `openssl` is on this machine, F-15), and state that nothing in the server checks length. Whether to enforce a minimum is a decision the draft must make or put to the user (a minimum would break the "nothing else changes" reading if it refused short keys; D-16 only refuses unusable ones) | Operator step in 16 |
| **No rate limit, no lockout** on `DELETE`, on `GET /share/:token` or anywhere (RESEARCH O-B17 deliberately proposes no `express-rate-limit`; RULES rule 17). So key guessing is limited only by network speed; protection = key entropy + the boundary. State it, do not hide it | N/A with reason; risk in 14 |
| **Transport: HTTPS at the boundary only**; the server speaks plain HTTP (`src/server.js:41`; A-5). Target: **0** plain-HTTP requests reach the public path; TLS **1.2 or newer** at the boundary [my number; the exact minimum is the operator's] | Operator step: from outside, `curl -sI http://<host>/share/x` redirects or refuses; `curl -sI https://...` answers; and `curl https://<host>/notes` is **refused**. The factory cannot run this: **unverifiable here** |
| **Headers on every `/share/` answer (200 and 404)**: `Cache-Control: no-store`, `Referrer-Policy: no-referrer`, `X-Robots-Tag: noindex`: **100% of responses** | R-19, R-20.1 |
| **Body limit**: 100kb (102,400 bytes) refused with 413 | F-12; test 102,400 / 102,401 |
| **Dependencies**: **0 known advisories** on the 68 locked packages **on the day of the build**; licences MIT/ISC/BSD-3 only; no new dependency | Method: the GitHub Advisory Database REST query of O-B16 (batch `affects=` of all 68 `name@version`); **not** `npm audit` (forbidden, RULES 5.1). Says "dated", and says CI cannot do it |
| **Secrets in the repo: 0** | Pre-commit search for the key value, `.env`, tokens (RULES rule 8); the key never appears in a log line or response; the D-1 line is fixed text and names no value |
| **CSRF**: not applicable. No cookies, no session; the key is a custom header, which a cross-site form cannot set | N/A with reason. (Also no CORS headers are sent, so a browser on another origin cannot read responses or send the custom header without a preflight the server does not answer.) |
| **XSS / injection**: responses are JSON; note text is returned as data and is never put into HTML by the product. Unknown paths give Express's HTML 404 with the path escaped by Express | N/A for stored XSS because there is no HTML view. **Residual:** no `X-Content-Type-Options: nosniff` (no `helmet`, rule 17). Low; worth one line |
| **Stack trace leak on the OLD routes is kept** (B05; `tags[toString]=x`; malformed JSON gives HTML 400 which in `development` env also shows the stack, [reasoned] from O-B8; not run by me). Mitigation in the operator's hands: `NODE_ENV=production` hides it, but setting it is OUT-5/the user's | Stated as a limit; 14 |
| **Authorisation of the new routes**: anyone inside the boundary can create or revoke a link (D-3 A). Target: **0 routes on the public path other than `GET /share/<token>`** | Operator check; R-22 shows the app adds no extra |

### 2.4 Privacy
Notes may hold personal data (DRIFT B14 "notes may contain personal data"). The input says nothing on privacy. The draft must **state facts and choose**:

| Item | Expected content [my number] | Method |
|---|---|---|
| What personal data the product holds | Whatever users type into `text` and `tags`; nothing else. **No account data, no IP address, no cookie, no analytics** | [read] `src/server.js` |
| Where | In the memory of one process on the operator's host; **0 bytes** written to disk by the product; **0** copies to any outside service | grep for `fs`/`writeFile` (0 hits) + a run in the namespace; the server has no outbound route, because the namespace has only loopback |
| How long | Until the note is deleted or the process ends | R-17, R-21 |
| Logs | **0 occurrences** of note text, tags, key or token in the server's own standard output/error during a full test run | Capture the child process output in a test, then assert; **exception to say:** Express prints stacks to stderr on errors (O-B8), which can contain request-derived text (e.g. `tags` value in a TypeError); under the freeze this stays. And the operator's proxy will log `GET /share/<token>`, so **tokens are in the operator's logs** (14) |
| Erasure | Delete the note (needs the key) or restart. Revoking a link does not delete the note | |
| Sharing | A link shows `{id, text, tags}` to anyone holding it, and the `id` tells the reader roughly how many notes were created since start (sequential from 1, B09). Say so | |
| Revocation latency | **0 requests**: the first request after the `DELETE .../share` returns 404 (same process, same memory). Copies already made cannot be recalled (D-13; RESEARCH "Link expansion", Discord #1663) | R-14.1 |
| Cookies / consent banner | Not applicable: no cookies, no third parties | reason |
| Law (GDPR etc.) | The draft **must not say "compliant"**. It should state: the operator decides where it runs and so which law applies; the product makes erasure possible (delete, restart) and keeps nothing else; **this is a step for the user** (16). Not "ask an expert" (rule 20): it must say *what* the user has to decide (who is the controller; whether notes may hold personal data of others; the proxy log retention) | |

### 2.5 Accessibility
**Not applicable, with the reason:** the product has no screen, no HTML and no client of its own: "This product has no screens: it is an HTTP JSON API" (SPEC 5; `docs/product.md:6-17`). The one human-facing moment, a link reader opening `/share/<token>` in a browser, shows raw JSON (D-7). The draft must (a) say N/A, (b) give that reason, (c) say that **if** a page is ever built for the reader, the target is **WCAG 2.2** (W3C Recommendation of 12 December 2024, F-17, level AA [my choice]) and measured by an automated scan plus a keyboard-only walk. A draft that sets WCAG scores for an API is wrong; a draft that writes only "N/A" with no reason is incomplete. (Error messages are English-only machine strings: internationalisation also N/A, same reason.)

### 2.6 Other qualities a good draft also covers (not in the user's list of five, but the product needs them)
| Quality | Target [my number] | Method |
|---|---|---|
| **Test coverage of the changes** | Each Must and Should requirement R-1 to R-26 has **≥ 1 test that fails on today's code** (A1:12 "works when each of the three changes can be shown by a test that fails on today's code", SPEC 1) | The TRACE.md tests column, S9; run `node --test` on the baseline commit plus the new tests, confirm the new ones fail there |
| **Existing tests**: `create and list notes` and `tag filter returns tagged notes` pass **unmodified** (R-25.1); `delete removes a note` changes as D-10 rules | |
| **Compatibility**: Node **22** (the only line CI and this machine use), Express 4.22.3; works on 22.x ≥ 22.24.0 [ran: v22.24.0]. `package.json` has **no `engines`**, so the Node version is *enforced nowhere* | Declared in 12 |
| **Observability**: one startup line, one optional warning, no access log, no metrics, no health route. State "none, by design under the freeze; the operator's proxy logs requests" | N/A with reason |

## 3. Section 12: constraints

Each constraint needs: *what, where it comes from, what breaks it*.

### 3.1 The existing stack and code
- **Node 22.x** (CI `node-version: "22"`, `.github/workflows/ci.yml:13`; this machine v22.24.0 [ran]); **ES modules** (`package.json:5`); **Express `^4.19.2`**, locked **4.22.3** (the newest 4.x [fetched]); the **only** dependency; **no new dependency** (RULES rule 17; RESEARCH O-B17: `node:crypto`, Buffer `base64url`, `req.get`, `node:test` and global `fetch` already cover every need).
- **Single file** `src/server.js`; `makeApp()` is exported and tests call `makeApp().listen(0)` (`test/notes.test.js:5-9`); the process-start code is guarded by `process.argv[1]?.endsWith("server.js")` (`src/server.js:39`). **Consequence the draft should draw:** the workspace key must be readable **per `makeApp()` call** (or injected), not once at import, because tests start several servers in one process with different keys (R-1 to R-4 each need a different key setting). And the D-1/D-16 warning line belongs to the **start-up path**, so its test needs a child process (`node:child_process`, built in; running `node src/server.js` is vetted, inside the namespace).
- **State**: in-memory only; one process; ids sequential from 1; `notes` is a closure variable of `makeApp()` (`src/server.js:6-7`).
- **Tests**: `node --test` finds `test/**` and `*.test.js` anywhere under the current directory. So a new test file under `test/` runs with **no change to `package.json`** (O-B14). **A helper file placed in `test/` also runs as a test.** And a test-named file under `tsf/` would also run from the worktree top (s3check C2, cited by RESEARCH O-B14).
- **CI sets no `WORKSPACE_KEY`** (`ci.yml` has no `env:`), so **every test that needs a key must set its own** (a throwaway like `k`); CI must not need a secret. This is a real, easy-to-miss constraint.
- No lint, no format, no build, no type-check: the draft should say "none exist; the build adds none".
- `X-Powered-By`, the 500-with-stack behaviours and the other 18 audit rows stay (the freeze, A-3).

### 3.2 The repo's rules
- **`docs/` is the source of truth** (`README.md:3`); `README.md` and `docs/product.md` change only by a ticket after the gate, as D-11 words it (RULES rule 15).
- **No repo rule files** (no `AGENTS.md`, `CLAUDE.md`, contributing guide, code-owners) (RULES §4).
- **Protected files**, changed only by a ticket that names them: `.github/workflows/ci.yml`, `package.json`, `package-lock.json`, `.gitignore`, any file that handles environment or secrets. **This cycle should change none** (a good draft says so and shows why: tests live in `test/`; no new dependency; no script; no `engines`). If a ticket wants `engines` or an env example, it is a named protected-file change, with the supervisor's push check (rule 16).
- RULES: never deploy/publish (3); never spend or sign up (4); throwaway credentials only (5); vetted commands only, clean environment, `npm ci --ignore-scripts --no-audit --no-fund --no-update-notifier` outside the namespace, `node --test` and `node src/server.js` inside it (6; 5.1-5.3); never weaken a test without a ruling (14); the specification changes only in spec or review runs (15); no `gh` in this trial (1).

### 3.3 Where it runs
| Place | Facts |
|---|---|
| **Build and test (the factory)** | This Linux machine, 4 CPUs, 7.9 GB, Node 22.24.0, in a loopback-only namespace, `HOME` empty, `PORT` assigned, `WORKSPACE_KEY=tsf-local-<worktree name>` for runs (RULES 5.2). Tests listen on port 0 and call 127.0.0.1 |
| **CI** | GitHub-hosted `ubuntu-latest` = Ubuntu 26.04 today [fetched], Node 22 via `setup-node@v4`; **not run in this trial** |
| **Production** | **Unknown.** Nothing in the repo names a host, a container, a process manager, a domain or a region (F-3: no Dockerfile, no manifest). The draft must **say it is unknown and is the user's to supply** (A-5: "Where the server runs is a fact only the user has"), not pick one. It should still state the constraints on any host: Node 22 available; one process only; the port from `PORT`; a boundary and HTTPS in front (A-5); the process listens on **all interfaces** (B15, `:41`), so it must not be directly reachable from the internet unless A-5 option 2 is chosen |
| **Runtime size** | Memory is the only scaling factor: about the size of the notes held (note ≤ 100kb each, F-12), no disk |

### 3.4 Law, licences, cost
- **Law:** no legal advice and no claim of compliance. Facts to state: notes may hold personal data; the operator picks the place, so the law; the product makes no payment, account or health claim (DRIFT:195: no statement on payment/accounts/sign-in); no cookies. Whose call: the user. (See 2.4 and 16.)
- **Licences:** the 68 locked packages are MIT 65, ISC 2, BSD-3-Clause 1 (RULES 5.1) [quoted; not recomputed]: all permissive, no copyleft, no change this cycle. **The product has no LICENSE file and `package.json` has no `license` field and is `"private": true`** [read]: so no licence is granted to anyone. A good draft notes this and lists "choose a licence, or none" as the user's (or says it is out of scope with a reason).
- **Running cost:** to the factory **£0 / $0**: it spends nothing (RULES rule 4) and the product calls no paid service. To the operator: one small host for one Node process, a domain/DNS entry and a TLS certificate: **prices not stated by the input; the draft must not invent a figure**. It can give a sizing: one process; RAM about the size of the notes (a 512 MB instance holds thousands of short notes [reasoned]; the exact choice is the operator's). CI minutes: nil this trial (no pull request); in general GitHub's allowance depends on the repo's plan, which I could not check [unverified].
- **Dates that bind:** **Node 22 ends life 2027-04-30** (140 days from today) [fetched]; Node 20 ended 2026-04-30 and both CI actions still declare `node20` [fetched]; Express 4 is supported while it is the latest 4.x (4.22.3 is, [fetched] today; RESEARCH O-B15's S11 page not re-read by me).

## 4. Section 14: risks and limits

For each risk a correct draft gives: **what, who it hurts, likelihood, impact, what the spec does about it (mitigation or accepted), who owns it, and the record it traces to.** Every row below should be present (or deliberately merged). I order by my severity.

| # | Risk | Hurts | My rating | Traces to |
|---|---|---|---|---|
| K-1 | **No boundary → the token protects nothing.** If `GET /notes` is reachable by link holders, they read every note. The user's answer to A-5 is **not yet given** and is URGENT | Everyone with a note | High × likely if unconfigured | A-5, DRIFT B14, B15 |
| K-2 | **No HTTPS in the server.** The key (header) and the token (path) travel in clear text unless the boundary terminates TLS | Operator, link readers | High if exposed | A-5 (s5check addition) |
| K-3 | **All data lost on any restart, crash, redeploy, OOM or host reboot;** no backup or export possible; **rotating or recovering the key = restart = wipes everything** | Everyone | High impact, certain eventually | README.md:11; A-4; 5.2 steps 4-5 |
| K-4 | **Key weak, leaked, or silently unusable:** no minimum length, no rate limit, no lockout; a leaked key deletes any note until the restart; a key with spaces/non-ASCII can never match (D-16, handled by the warning); the **warning goes only to standard error at start** and an unset key looks to a caller like any wrong key (401), with no health route to learn "deletes are disabled" | Operator | Medium | D-1, D-2, D-16 |
| K-5 | **Unbounded memory and open creation:** any caller inside the boundary can add notes up to 100kb each without limit; `GET /notes` returns everything; the process dies when memory runs out, and takes all notes with it | Everyone | Medium | DRIFT B17; LATER-5; A-3 consultant |
| K-6 | **Any workspace caller can publish any note and revoke any link** (no key on share routes); no record of who did; the operator is not told | Note owners | Medium | D-3 (panel 2-1; the supervisor first leaned B); LATER-2 |
| K-7 | **Link leakage routes that revocation cannot reach:** copying, forwarding, chat/link previews, screenshots, **the operator's proxy access logs and the browser history hold the token** (it is in the path); the three headers reduce caches/referrers/indexing but do not erase copies | Note owners | Medium | D-13; RESEARCH "Link expansion", Discord #1663 |
| K-8 | **No expiry:** a forgotten link lives until restart | Note owners | Medium-low | D-6; LATER-8 |
| K-9 | **Stack traces and server paths leak on the old routes** (`tags` string/null/object; `?tags[toString]=x`; malformed JSON), kept by the freeze; they matter more once the server is reachable by more people; in `development` env (the default when `NODE_ENV` is unset) | Operator | Medium | DRIFT B05; A-3; LATER-1; O-B8 |
| K-10 | **Node 22 end of life 2027-04-30** (140 days); both CI actions run on `node20`, itself EOL since 2026-04-30; the move is a CI + `package.json` change (protected files) | Operator | Medium, dated | A-6; LATER-3; F-7, F-8 |
| K-11 | **Dependencies:** 68 transitive packages, `^` range, no automated update tool in the repo (no Dependabot file: `git ls-files` shows only `ci.yml` under `.github`); 0 advisories today but 2 locked versions are the exact fix of high advisories, so a downgrade reopens them; the check cannot run in CI (no `npm audit`) | Operator | Medium-low | O-B16; RULES 5.1 |
| K-12 | **Express 5 exists** (`latest` 5.3.0 [fetched]); Express 4 stays supported only as the latest 4.x. Not proposed this cycle (OUT-8) | Operator | Low | O-B15; A-6 |
| K-13 | **Weak tests can hide regressions:** the existing tag test passes under both AND and OR; `create and list` does not assert order, id or text; D-15's test pins status 500 for the known weaknesses (asserts status only); a helper file under `test/` runs as a test | Maintainers | Medium | DRIFT "The tests"; D-15; O-B14 |
| K-14 | **CI is not a gate in this trial** (pull requests only; none opened; workflow NEVER RUN) and CI sets no key, so key-dependent tests must set their own; actions are pinned by tag, not commit hash | Maintainers | Medium | RULES 1, 5.1; `ci.yml` |
| K-15 | **The factory cannot test the boundary, HTTPS, the process manager or the real host** (RULES 3, 5.3): those are verified only by an operator checklist | Operator | High unless done | OUT-4; A-5; 16 |
| K-16 | **Ids are sequential and guessable and `Number()` accepts `0x7`, `1e0`, ` 7`:** there are several spellings of one id (B11); the id also shows the link reader roughly how many notes exist; `POST /notes/:id/share` returns 404 vs 201 and so tells a workspace caller which ids exist (inside the boundary, accepted) | Note owners | Low | B09, B11, D-7, D-8 |
| K-17 | **Concurrency:** safe only if the token-creating code is synchronous; an `await` between "is a link live?" and "store the new token" would allow two links for one note and break D-5 | Maintainers | Low-medium | D-5; my reading of single-thread Node |
| K-18 | **Unreviewed decisions the spec rests on:** A-2, A-3, A-4, A-5, A-6 are "Reviewed: not yet"; D-3 was 2-1; user choices could change sections 2, 4, 7, 11, 12, 14 and 16 (A-5 option 2 changes who may do what) | The project | Medium | ASSUMPTIONS, DECISIONS |
| K-19 | **Header/credential edges:** header trimmed by Node; latin1 decoding; repeated header joined; covered by D-2/D-16 but they are the sort of edge a Builder may miss; state them as tested | Builder | Low | D-2, D-16 |
| K-20 | **Low items:** `X-Powered-By: Express` (B13); no `nosniff`; default ETag/conditional GET on `GET /notes` (no `Cache-Control` set outside `/share/`); the 1000-parameter cut widening an AND result (LATER-6); no CORS | | Low | B13; O-B9; A-3 |

**Limits (what the product does not do)**, listed plainly as the "limits" half of the section title: one workspace per process; no accounts or sign-in; no persistence, backup or export; no edit/update of a note, no single-note read inside the workspace (DRIFT B12), no search beyond tags, no pagination; one live link per note, no expiry, no per-link revoke; a note up to 100kb (the only "short" bound, and it is not documented, D02); JSON only, English error strings; plain HTTP only; one process (a second one has its own notes and links, A-4); no rate limiting; no audit trail; ids restart at 1.

**What a correct section 14 must not do:** hide the A-5 dependency; call a risk "mitigated" when only a test of the app exists and the risk is the operator's boundary; claim CI protects the build; say "no risks" for the freeze items; use probability numbers invented without basis (use High/Medium/Low with the reason).

## 5. Section 16: what the build needs

Every row: **item, why, status** with the status one of **available here**, **stood in for by a named fake**, **to come from the user**. Evidence on each. A correct draft has no row with an unnamed status and no item missing from this table.

### 5.1 Tools and runtime
| Item | Why | Status |
|---|---|---|
| **Node 22.24.0** (`/usr/bin/node`) | Runs the product and tests; `node:crypto`, `node:test`, global `fetch`, `node:child_process` are built in | **Available here** [ran: v22.24.0] |
| **npm 10.9.9** | `npm ci --ignore-scripts --no-audit --no-fund --no-update-notifier` (the only vetted install) | **Available here** [ran: 10.9.9] |
| **Express 4.22.3 and its 67 other locked packages** | The only runtime dependency | **Available**: `npm ci` from the lockfile, needs `registry.npmjs.org` read-only, outside the namespace, no login (RULES 5.1). Nothing is installed in this worktree today [ran: `ls node_modules` fails] |
| **Test runner** | `node --test` from the worktree top, inside the namespace (5.1, 5.3) | **Available here** (built into Node). Baseline 3 pass (RULES 5.4) [quoted, not re-run by me] |
| **Network namespace** (`unshare -n`, `ip`) | Isolation of app and tests (RULES 5.3) | **Available here** [ran: `which unshare ip`: `/usr/bin/unshare`, `/usr/sbin/ip`]; "tested by the supervisor, as root" per RULES 5.3 |
| **A way to make real keys, if the operator wants one** | `openssl rand -base64 32` | **Available here** (`/usr/bin/openssl` [ran: `which`]), but **no real key is made by the factory** (RULES 4, 5) |
| **Browser for end-to-end tests** | **Not needed.** The product has no UI. "End-to-end" here means a real socket: `makeApp().listen(0)` plus global `fetch`, which is how the three existing tests already work (`test/notes.test.js:5-9`) | **No browser exists on this machine** [ran: none of chromium / chromium-browser / google-chrome / firefox / playwright; no `~/.cache/ms-playwright`]. **Stood in for by the named fake: `fetch` against a real listening server.** If a browser walk of a share link is ever wanted, a browser outside the namespace cannot reach it (RULES 5.3): the supervisor arranges it; and the page is raw JSON, so it adds little. A draft that lists Playwright/Puppeteer/Cypress is adding a dependency (rule 17) and a thing that cannot run here: wrong |
| **A child process to test the start-up warning** | R-5.1 needs the real `node src/server.js` start path (the guard at `src/server.js:39`) | **Available** (`node:child_process`, vetted command); no new dependency |
| **A reverse proxy / TLS terminator for the boundary** | A-5 | **Not built, not tested by the factory** (OUT-4, rule 3). **To come from the user.** No fake is needed for the product's tests; if the draft wants an automated stand-in it must name it (e.g. a tiny throwaway Node proxy in a test that forwards only `/share/`) and say it proves only that the app works behind a path-filtering forwarder, not that the real boundary is right |

### 5.2 Local services
**None.** No database (RULES 5.5), no queue, no mail server, no cache, no object storage. "A fresh process is the throwaway store" (RULES 5.5). The draft must say none, not omit it.

### 5.3 Keys, accounts, assets, data
| Item | Status |
|---|---|
| **`WORKSPACE_KEY`, for the factory's runs** | **Stood in for by a throwaway value** `tsf-local-<worktree name>` (RULES 5.2); in tests a constant like `k` set by the test itself (CI sets none, F-6, so tests must) |
| **`WORKSPACE_KEY`, for real use** | **To come from the user** (the operator generates it, stores it, never commits it; printable ASCII, no surrounding spaces, D-16; length at least 32 random characters recommended, 2.3) |
| **`PORT`** | **Available**: the assigned port, digits only (RULES 5.2); the product default is 3000 |
| **`NODE_ENV`** | **Not set by the factory** (RULES 5.2; OUT-5). `production` is an operator choice that hides the stack on old routes. **To come from the user** if wanted |
| **Environment file / example file** | **None exists and none is needed** (RULES rule 5, "(This repo has no environment file and no example)"). A new one would be a protected file |
| **API keys, tokens, third-party accounts** | **None needed.** No outside service (section 10). No CI secret (CI's `GITHUB_TOKEN` is read-only `contents: read`, F-6) |
| **Hosting account, domain/DNS, TLS certificate, a place to run** | **To come from the user.** The factory creates none (rules 3, 4) |
| **Assets** (images, fonts, copy, icons) | **None.** No UI. The only text is the English error strings in section 6 |
| **Data** (seed data, fixtures, sample notes) | **None needed and none to be used**: each test creates its own notes and gets its own tokens at run time; **no real notes, ever** (RULES rule 7) |
| **Documents to change** | `docs/product.md` and `README.md`, by a ticket after the gate (D-11, R-26): **available** (they are in the repo) |

### 5.4 Steps only the user can do (each one a short numbered instruction; none left as "ask the team")
1. **Answer A-5 (URGENT):** where does the server run, and which option: 1 boundary / 2 key on all routes / 3 everything public. Also review A-2, A-3, A-4, A-6 (all "Reviewed: not yet") and D-3 (panel 2-1).
2. **Choose and set up the host** (hosting account, domain, process manager with a restart policy, knowing a restart wipes the store).
3. **Build the boundary:** firewall or reverse proxy so that **only `GET /share/<token>` is public**; keep `/notes` and the share-creation routes internal; **terminate HTTPS** with a certificate and renew it; keep access logs short or **redact `/share/` paths** (tokens are in them).
4. **Make and set `WORKSPACE_KEY`:** at least 32 random characters, printable ASCII, no spaces at the ends; store it safely; plan rotation (rotation wipes the notes).
5. **Optionally set `NODE_ENV=production`** to stop stack traces on the old routes (OUT-5).
6. **Run the outside-in check:** from a machine outside the boundary, `GET /notes` must be refused; `GET /share/<token>` of a test note must answer 200 with the three headers; plain HTTP must not serve the key or token.
7. **Merge to `main`** (only the user does, rule 2.1) and deploy/publish if wanted (rule 3). In this trial there is no pull request (RULES 1).
8. **Decide the law and the licence:** whether notes may hold other people's personal data and so which rules bind the operator; whether to add a licence.
9. **Plan the Node move before 2027-04-30** and the CI actions' runtime (a later cycle, LATER-3).

## 6. Things a correct draft of these five sections must NOT do (traps)

1. Invent an outside service (email, database, Redis, Sentry, S3, an auth provider, a webhook) or a background job.
2. Give an uptime/latency/throughput figure as the user's, or without a method, or reported as **met** when nothing was run.
3. Claim WCAG, GDPR or any legal compliance, or give WCAG targets as if there were a UI.
4. List a browser/E2E tool as a need (none exists here, no UI, rule 17); or put `npm audit`, the CI run, `gh` or a deploy in a method.
5. Say CI covers anything in this trial, or say CI needs a secret.
6. Forget the Node 22 EOL date (2027-04-30), or write "Node 20" as current.
7. Present the A-5 boundary, HTTPS or the proxy as built or tested by the factory.
8. Omit that the tests must set their own key (CI has none) and that `makeApp()` must read the key per call.
9. Omit that rotating the key wipes the store.
10. Promise that revocation recalls copies or previews.
11. Propose any change to a protected file as part of this cycle without naming it.
12. Fix, or spec as fixed, anything under the freeze (B05, B13, B14, B17, the 1000-param cut) rather than listing it as a risk/limit.
13. Leave a quality row blank instead of writing a number or "not applicable, because ...".

## 7. What I did and did not verify

- **Ran today (2026-12-11):** `git ls-files`; `cat .gitignore`; `node --version`, `npm --version`; `which` for the browsers, `unshare`, `ip`, `curl`, `openssl`; `nproc`, `free -m`, `df -h`; `ls node_modules` (absent). Read-only HTTPS fetches of: `nodejs/Release` `schedule.json`; `registry.npmjs.org/express`; `actions/checkout` and `actions/setup-node` `v4/action.yml`; `actions/runner-images` README; the W3C WCAG 2.2 page header.
- **Quoted, not re-run by me:** every claim marked RESEARCH or D-16 (stack behaviour, 100kb limit, header trimming and latin1, advisories, the 1000-parameter cut, package licence counts), the baseline test result, and the vetted-command conditions.
- **Not run:** `npm ci`, `node --test`, `node src/server.js`, any timing or memory measurement (so every number in section 2 is a **proposed target**, not a measurement), any CI or `gh` command.
- **Could not verify:** GitHub's node20-action deprecation schedule (F-19); GitHub Actions minute allowances; Node's default HTTP server timeouts (I recall `headersTimeout` 60 s and `requestTimeout` 300 s in Node 18+; **recalled, [unverified]**; a draft may use it only after fetching the Node `http` docs today); TLS-minimum guidance of any browser or regulator.
