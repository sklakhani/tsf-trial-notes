# S7 technical approach: Opus's proposal (written separately)

**Inputs, read-only at records `d01813d`:**
- `tsf/spec/SPEC.md` (§1–§9, §17; 69 requirements) and `TRACE.md`;
- `tsf/DECISIONS.md` (D-1 to D-17) and `tsf/ASSUMPTIONS.md` (A-1 to A-6);
- `tsf/spec/RESEARCH.md`;
- `tsf/RULES.md` §5;
- the code: `src/server.js`, `test/notes.test.js`, `package.json`, `package-lock.json`, `.github/workflows/ci.yml`.

I have not seen Astra's proposal, and I did not look in Astra's worktree.

**What each point rests on:**
- **[code]** the repo at the baseline;
- **[research]** RESEARCH.md findings, or my own runs X1 to X8 recorded in my S3/S5 checks;
- **[source]** a dependency's source, fetched in S3;
- **[reasoning]** my inference;
- **[recalled]** from memory, not verified today.

There is no product code and no pseudocode here.

---

## 1. Stack: kept as it is

- Node 22 (v22.24.0 here; CI `node-version: "22"`), ES modules, Express 4.22.3 (locked from `^4.19.2`), the built-in test runner (`node --test`), and the built-ins `node:crypto`, `node:net` and `node:child_process` for tests. **[code]** `package.json`, `package-lock.json:238`, `ci.yml`; RULES §5.2.
- **No new dependency.** Random tokens (`crypto.randomBytes`, base64url), digest comparison (`createHash`, `timingSafeEqual`), routing and tests are all present (RULES rule 17). **[research]** O-B17.
- No change to `package.json`, `package-lock.json`, `ci.yml` or `.gitignore` (protected, RULES §4). `npm test` already runs `node --test`, which finds new files under `test/`. **[code]** `package.json:8`; **[research]** O-B14.
- Keeping Node 22 and Express 4 is A-6 and the freeze (A-3); end of life 2027-04-30 is a Later item (R-60). No alternative is needed for keeping the stack.

## 2. The main parts and their boundaries

All of it stays in the one app module, built by `makeApp()`. That is the code's own structure, and the tests import it. **[code]** `src/server.js:3, 36`; `test/notes.test.js:3`.

| Part | What it owns | Its boundary | Rests on |
|---|---|---|---|
| **App factory** (`makeApp`) | Builds one app instance, with all of its state in the instance's closure | The only constructor. `makeApp()` with no argument keeps working, so the two unchanged tests (R-53) still call it as they do | [code] `src/server.js:3–7` |
| **Process entry** (the `if (process.argv[1]?.endsWith("server.js"))` block) | Reads `PORT` and `WORKSPACE_KEY` from the environment, passes the key to `makeApp`, writes the D-1 warning line to standard error when the key is unusable, listens, and prints the listen line to standard output exactly as today | The only place that reads the environment and the only place that prints at startup | [code] `src/server.js:39–41`; D-1, D-16; R-10 |
| **Note store** | The `notes` array and the `nextId` counter. Unchanged. | Read and written only by the note routes, and by the share routes for lookup | [code] `src/server.js:6–7` |
| **Share store** | Live links only: token → note id (D-5: revoked tokens are not kept) | Read and written only by the three share routes, and by note deletion (D-8) | [reasoning] |
| **Key guard** | Decides at construction whether the key is usable (D-1, D-16). For each delete request it decides allow or 401. | Used by `DELETE /notes/:id` only | D-1, D-2, D-12, D-16 |
| **Share section** | The pre-routing header step for `/share` (D-13), the three new routes, and the error handler scoped to them (D-14) | Mounted as one unit, **before** the JSON parser and the old routes (§3.4) | [reasoning] on [source] Express 4 |
| **Old routes** | `POST /notes`, `GET /notes`, `DELETE /notes/:id`, as today | Changed in exactly two places: the AND match, and the key guard plus link removal on delete | [code] `src/server.js:9–34` |

**State lives in the `makeApp` closure, per instance.**
- Notes, `nextId`, the share store and the key's digest all live there.
- A fresh instance is a restart: everything is empty, and ids start at 1 (R-32, R-47; A-4).
- Nothing is global, so tests never share state. **[code]** `src/server.js:6–7` already works this way.

## 3. How each change fits the existing app

### 3.1 How `makeApp` gets the key and a random source

- `makeApp` takes one optional options object. The proposed fields:
  - the workspace key (a string, or absent);
  - a random-bytes function (default: `crypto.randomBytes`);
  - the share store (default: a new `Map`).
- **[reasoning]** Tests pass these directly:
  - a key per test (R-1 to R-14, R-68, R-69);
  - a controlled random source for R-28.1, R-31.1 and R-32.2 (as now worded at `d01813d`);
  - a share store that throws, for R-38.1 to R-38.3 (fault injection).
- **The entry point passes `process.env.WORKSPACE_KEY`.** `makeApp` itself never reads the environment. So a test is never affected by the ambient environment, and the clean environment of RULES §5.2 has no key anyway.
- **Rejected:** `makeApp` reading `process.env` itself, with tests setting `process.env.WORKSPACE_KEY` and patching `crypto`. **Why:** `process.env` is global to the test process, and leaks between tests in one file. ES-module imports of `node:crypto` cannot be patched in place. Tests would control the app through side effects instead of arguments. **[reasoning]**; **[recalled]** that ESM named imports are read-only bindings.

### 3.2 The key check (`DELETE /notes/:id`)

- **At construction:**
  - the guard applies D-16's rule once: unset, empty, surrounding whitespace, or any character outside printable ASCII means "unusable";
  - it keeps only the SHA-256 digest of a usable key.
  - The entry point uses **the same rule** for the warning, so the warning and the behaviour cannot disagree (R-10, R-68, R-69). **[reasoning]**
- **Per request, in the order R-6.1 requires,** and **before** the note is looked up (D-2; R-11):
  1. unusable key → 401;
  2. the header present more than once → 401. Counted with `req.headersDistinct`, whose values are arrays with no join logic. **[research]** O-B5: X1 ran with `["k","k"]`; Node docs S5.
  3. missing → 401;
  4. otherwise SHA-256 of the header value against the stored digest, with `crypto.timingSafeEqual`. Equal-length digests mean no throw. **[research]** O-B4, X1.
- **Every refusal** gives exactly `{"error": "unauthorized"}` with `WWW-Authenticate: Workspace-Key realm="notely"` (D-2, D-12).
- **On success,** the existing lookup by `Number(req.params.id)`, the existing 404 and the existing 204 are kept (R-12, R-13). The deleted note's live link is also removed from the share store (D-8; R-30).
- **Rejected:** counting repeats from `req.rawHeaders` by hand. **Why:** `headersDistinct` already gives exactly that, case-folded, from Node itself. **[research]** S5, Node v22 docs.
- **Encoding, [reasoning]:** both sides are hashed as UTF-8 strings. Because D-16 admits only printable ASCII keys, any header that could match is ASCII too. The latin1 decoding of a non-ASCII header (D-16, s5check) therefore never produces a false match.

### 3.3 The tag filter (`GET /notes?tags=`)

- Change the match from "any" to "every" in the existing handler, and correct the comment on the line above. Nothing else changes. **[code]** `src/server.js:23–24`.
- The parsing stays character for character: `String(req.query.tags).split(",")`, lowercased, untrimmed, with empty pieces kept, and `if (req.query.tags)` as the guard (D-9; R-15 to R-20). That includes its frozen throw on `?tags[toString]=x` (A-3; R-49) and the qs 1000-parameter cut (O-B9).
- **Rejected:** rewriting the parser to handle arrays and objects explicitly. **Why:** it would change R-49 and R-50 (frozen, A-3; D-15), and D-9 chose "keep the parsing".

### 3.4 The share section beside the old routes

The order of registration in the app is: share headers → share router → JSON parser → old routes. Express's default handler stays last.

1. **The D-13 headers, before routing.** A middleware mounted on the path `/share` sets `Cache-Control: no-store`, `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex`, then passes on.
   - It runs for every method, before any route.
   - So the answers Express gives on its own also carry the headers: `HEAD` (handled by the GET route), `OPTIONS` (Express's automatic reply), and the default 404 for a wrong method (R-36.3 to R-36.5, R-39.2).
   - **[research]** X7: HEAD and OPTIONS on a GET route.
   - **[source]** finalhandler 1.3.2's `send()` removes only `Content-Encoding`, `Content-Language` and `Content-Range` before its 404 or error page. So headers set earlier survive.
   - **[recalled, to verify in the build under R-36.5]** a mount path matches `/share` and `/share/…`, not `/sharex`, and ignores case like the routes. Whether the bare `/share` (no slash) should carry the headers is a detail for review: D-13 says "under `/share/`".
2. **The share router**, holding the three routes `POST /notes/:id/share`, `GET /share/:token` and `DELETE /notes/:id/share`, with **its own error handler as its last layer** (D-14).
   - Any error raised in its layers answers 404 `{"error": "not found"}`, with no stack. That includes:
     - the `URIError` Express raises while decoding a malformed path parameter, which happens before any handler (s3check C1; R-37);
     - a throw inside a handler (R-38).
   - On `/share/…` the D-13 headers are already set; the `/notes/:id/share` routes do not get them (D-14).
   - **[reasoning]** on Express 4 behaviour: an error raised inside a router goes to that router's error layers. A router, as an ordinary middleware, is skipped while an error from elsewhere is travelling. So errors from the old routes never reach this handler, and they keep today's 400 or 500 pages (R-38.4).
3. **Mounted before the JSON parser.** The three new routes read no body. If they sat after `express.json()`, a malformed or oversized body sent to `POST /notes/1/share` would fail in the parser, before routing, and get today's 400/413 page with a stack. That contradicts D-14's "any error raised on them". Mounting them first means the parser never runs for them. A request that matches none of them passes through unchanged to the parser and the old routes, which see exactly what they see today. **[reasoning]** on **[code]** `src/server.js:5`.
4. **Handlers stay synchronous** (`crypto.randomBytes` called synchronously; in-memory maps). **[code]** the existing handlers are synchronous. **[recalled]** Express 4 does not forward a rejected promise to error middleware. So no async handler is introduced, and every throw reaches the scoped handler.
5. **Behaviour:**
   - **Create:** look up the note by `Number(req.params.id)` (D-8). If it has a live link, answer 200 with the same url (D-5; R-27). Otherwise draw 32 bytes from the injected source, encode them as base64url, and draw again while the result equals a live token (D-5; R-31). Store the link and answer 201 `{"url": "/share/<token>"}` (D-4, D-6; R-21).
   - **Read:** look up the exact path string. Never decode it as base64 (D-6; R-35; **[research]** O-B3, X1). Answer `{id, text, tags}` of the current note (D-7; R-24), or 404 (R-25).
   - **Revoke:** remove the note's live link, then 204, or 404 (D-8; R-26, R-33).

**The share store's shape, a new choice.** One map, token → note id. The reverse question, "does note N have a live link?", is answered by scanning it. Links ≤ notes, and the product is a single small process; the store bound is Later (R-62). **[reasoning]**
- **Rejected:** putting the token on the note object. **Why:** the note object is what `POST /notes` and `GET /notes` return (`res.json(note)`, `res.json(out)`; **[code]** `src/server.js:16, 26`). It would leak into their exact bodies (R-40, R-46) unless stripped in every place, and it mixes link state into the frozen note shape.
- A second map (note id → token) would also work. One map keeps the injected fault-store small (R-38). Either is easy to change later.

## 4. Tests: organisation and running

- **Where.** In `test/`, found by the default patterns of `node --test` (**[research]** O-B14). No helper is named `*.test.js` outside `test/`. Nothing test-named goes under `tsf/` (s3check C2).
- **The existing file `test/notes.test.js`:**
  - `create and list notes` and `tag filter returns tagged notes` stay byte-for-byte (R-53);
  - `delete removes a note` is changed per D-10 to start the app with a key, send it, and check that the note is gone (R-2).
- **New tests, grouped by the requirement sections they prove:**
  - the delete key;
  - the tag filter;
  - the share links;
  - what stays as it is, including the D-15 tests. Those assert the status only, and are named and commented as known weaknesses kept under A-3.
  - startup.

  Each criterion's id (R-n.m) appears in its test's name, so TRACE's "tests" column can point at it.
- **How they reach the app:**
  - most tests call `makeApp(options)` and listen on port 0, as the existing tests do (**[code]** `test/notes.test.js:5–10`), using the global `fetch` (**[research]** O-B14);
  - repeated headers (R-5) need raw HTTP over `node:net`, since `fetch` joins headers (**[research]** X1 did it);
  - the startup criteria (R-9, R-10, R-68, R-69) spawn `node src/server.js` with `node:child_process`, an explicit minimal environment (`PATH`, `PORT`, and `WORKSPACE_KEY` when needed), and a free port. They read standard error and standard output, then stop the child.
- **The port, [reasoning]:** a port found by binding 0 and closing. Inside the network namespace no other process competes for it.
- **Running.** Only the vetted forms (RULES §5.1, §5.3):
  - `npm ci --ignore-scripts --no-audit --no-fund --no-update-notifier`, outside the namespace;
  - then `node --test` from the worktree top, in the clean environment, inside `unshare -n` with loopback up.

  The spawned server is `node src/server.js`, the vetted SAFE command, running in the same namespace (RULES §5.1, "`node src/server.js` … SAFE … inside the network namespace"). No `NODE_ENV` (RULES §5.2).
- **Code-review criteria** (R-6.1, R-23.1, R-31.2, R-36.5, R-39.1) are checked by a reviewer against the diff, not by a test. TRACE should say "review" in its tests column.
- **CI** (`ci.yml`) is unchanged and not run here (RULES §5.1).

## 5. The three decisions hardest to change later

1. **A share link is a bearer token in the path, `/share/<43 base64url characters>`, matched exactly, and returned as a relative path** (D-4, D-6). Once links are sent to people, their form cannot change without breaking them.
   - **Rejected:** a stateless signed token (an HMAC of the note id with a server secret). It would survive restarts. **Why rejected:** it cannot revoke one link without keeping state anyway (`docs/product.md:17`). It would need a second secret (against D-11's "one secret"). And after a restart reuses note ids (DRIFT B09), an old signed link would point at a new note.
   - Rests on: D-5, D-6, A-4 and B09; **[reasoning]**.
2. **The `makeApp(options)` seams: key, random source, share store.** Every new test is written against them. Changing them later means rewriting the suite.
   - **Rejected:** environment variables and module patching (§3.1).
   - Rests on: **[reasoning]**; the existing `makeApp()` export **[code]**.
3. **The share section isolated as one unit**, with the pre-routing headers and a scoped error handler, mounted before the JSON parser. Every later change to error handling (for example LATER-1, R-56) has to respect this split.
   - **Rejected:** a single global error handler (D-14 option B). **Why:** it changes every old route's error answers, against the freeze (A-3).
   - **Rejected also:** try/catch inside each new handler. **Why:** it cannot see the `URIError` the router raises while decoding the path, before any handler runs (R-37; s3check C1).
   - Rests on: **[reasoning]** on **[source]** Express 4 and finalhandler; D-13, D-14.

## 6. New choices, each with one alternative rejected

| Choice | Rejected alternative | Why | Rests on |
|---|---|---|---|
| `makeApp(options)`; only the entry point reads the environment | `makeApp` reads `process.env` | Global state, leaks between tests | reasoning |
| The warning is printed by the entry point, not by `makeApp` | `makeApp` prints | Noise on every test instance, and a second line if two instances start | reasoning; R-10 |
| One D-16 rule shared by the warning and the guard | Two copies of the rule | They could drift apart | reasoning |
| Repeated header counted with `req.headersDistinct` | Scan `req.rawHeaders` | Node already gives the unjoined array | research O-B5 |
| Share store: one map, token → note id; reverse by scan | The token stored on the note | It would leak into `POST`/`GET /notes` bodies | code `src/server.js:16, 26` |
| Share router mounted before `express.json()` | After it, as the old routes are | A bad body would fail in the parser with a stack, before D-14's handler | reasoning on code `:5` |
| Startup tests spawn `node src/server.js` on a free port | Assert the warning from `makeApp` | The criteria name the process and its streams | R-9/R-10/R-68/R-69 wording |

## 7. Questions and limits I did not settle

- **Q-a, the bare `/share`.** D-13 says "under `/share/`". Should the bare `/share` (no slash) also carry the headers? A mount on `/share` would give it them. It is harmless either way; R-36.5's review should rule.
- **Q-b, case.** A mount path ignoring case is **recalled**, not verified. The build's tests R-35.3 (`/SHARE/T`) and R-36.5 will show it.
- **Q-c, async handlers.** Express 4 not forwarding rejected promises is **recalled**. The design avoids async handlers, so nothing depends on it.

## 8. Checked / not checked

**Ran:**
- read-only `git -C /root/work/tsf-wt/records`: `log e6eb30a..d01813d`, `diff --stat`, `diff` of the entries (none changed), `show` of the supervisor's edit-3 note and the SPEC/TRACE changes (R-28, R-32.2, R-36.5);
- `grep`/`sed` of finalhandler 1.3.2's `send()` from my S3 fetch;
- a commit with a secret scan.

**Relied on earlier runs:** X1 (headers, `timingSafeEqual`, base64url), X7 (HEAD and OPTIONS), s3check C1 (`URIError`), as recorded.

**Not verified today:** the three recalled points in §7.

**Not done:** no product code, no pseudocode, no new dependency, no fetch, no `gh`/push. I did not look at Astra's proposal.
