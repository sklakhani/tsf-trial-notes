# S1 — drift audit, slice "the whole of the documents" (Opus)

Run 1, stage S1. Written 2026-12-10.
- Worktree `/root/work/tsf-wt/w/1-01-opus`. Its product files equal `main` at `6483897296073e80c839399b5d5ac68f472f01cb`: `git diff --exit-code 6483897… HEAD -- . ':(top,exclude)tsf'` exited 0 **[ran]**.
- Rules: `tsf/RULES.md` at records `941d0374efb99ef0e679cbe7e033feaf0dc85194`.
- The slice: `README.md`, `docs/product.md` and the commit message of `6483897`, compared with `src/server.js` and `test/notes.test.js`.

Tags: **[read]** = I read it in a file at the line given. **[ran]** = I ran something and saw the output. Probe ids (P1, T1, D1 …) refer to the probe log in §0. **[reasoned]** = my inference, not verified.

## 0. What I ran

Everything below was run in the clean environment of RULES §5.2, with exactly these values:
- `env -i`, `HOME=/root/work/tsf-wt/home/1-01-opus` (created with `tmp/` and an empty `npmrc-global-empty`).
- `PATH=/usr/bin:/bin:/usr/sbin`, `LANG=C.UTF-8`, `TMPDIR=<HOME>/tmp`.
- The §3 git variables.
- `npm_config_userconfig=/dev/null`, `npm_config_globalconfig=<HOME>/npmrc-global-empty`, `npm_config_registry=https://registry.npmjs.org/`.
- No `WORKSPACE_KEY`.

1. **Install**, outside the namespace, from the worktree top: `npm ci --ignore-scripts --no-audit --no-fund --no-update-notifier`. Result: "added 68 packages in 3s", exit 0.
2. **Tests**, inside `unshare -n sh -c 'ip link set lo up && node --test'`: `# tests 3`, `# pass 3`, `# fail 0`, exit 0. The three tests are "create and list notes", "tag filter returns tagged notes" and "delete removes a note".
3. **Server and probes**: `PORT=4101 node src/server.js` in the background, inside `unshare -n`, with loopback up. The probe scripts ran inside the same `sh -c`. They are throwaway `node` scripts using `fetch` against `127.0.0.1:4101`, kept outside the repo in my scratchpad (`…/scratchpad/probes/probe.mjs`, `probe500.mjs`) and not committed.
   - Server log: `notely on :4101`.
   - `/proc/net/tcp6` showed the listener as local address `0000…0000:1005` (port 4101) in state `0A` (LISTEN), so it listens on all interfaces.
   - Then: kill, start again, probe again (restart check).
4. `git status --short` after each run printed nothing: no product file changed, and `node_modules/` is ignored.

Probe log, as printed:
- `P1` POST `{text:"first"}` → `201 {"id":1,"text":"first","tags":[]}`
- `P2` POST `{text:"second",tags:["Work","HOME"]}` → `201 … "tags":["work","home"]`
- `P3` POST `{}` → `400 {"error":"text required"}`
- `P4` POST `{text:"   "}` → `400 {"error":"text required"}`
- `P5` POST `{text:42}` → `400 {"error":"text required"}`
- `P6` POST `text/plain` body `hello` → `400 {"error":"text required"}`
- `P7` POST malformed JSON → `400`, `text/html` page `<pre>SyntaxError: Expected property name or '}' in JS…`
- `P8` POST `{text:"t",tags:"a"}` → `500`, `text/html` page `TypeError: tags.map is not a function`.
  - `probe500.mjs`: the 500 body contains `at file:///root/work/tsf-wt/w/1-01-opus/src/server.js:14:51` and paths under `/node_modules/express`.
- `P9` POST `{text:"t",tags:null}` → `500`, `TypeError: Cannot read properties of null`
- `P10` POST `{text:"extra",id:999,owner:"x"}` → `201 {"id":5,"text":"extra","tags":[]}`. The id 999 is ignored, and ids 3 and 4 were used up by the failed P8 and P9.
- `P11` POST `tags:[1,true,"A","a"]` → `201 … "tags":["1","true","a","a"]`
- `P12` POST text of 200 000 chars → `413`
- `L1` GET `/notes` ids → `[6,5,2,1]`
- New notes `only-a` (tags `[a]`), `a-and-b` (tags `[a,b]`), `only-b` (tags `[b]`) got ids 7, 8, 9.
- `T1` GET `?tags=a,b` → `["only-b","a-and-b","only-a","mixed"]`. An AND match would give `["a-and-b"]` only.
- `T2` GET `?tags=A` → `["a-and-b","only-a","mixed"]`
- `T3` GET `?tags=a,%20b` → `["a-and-b","only-a","mixed"]`. The `" b"` is not trimmed, so `only-b` is missed.
- `T4` GET `?tags=` → 7 notes (no filter)
- `T5` GET `?tags=a&tags=b` → `["only-b","a-and-b","only-a","mixed"]`
- `T6` GET `?tags=zzz` → `[]`
- `D1` DELETE `/notes/1`, no header → `204`
- `D2` DELETE `/notes/2`, `X-Workspace-Key: wrong` → `204`
- `D3` DELETE `/notes/1` again → `404 {"error":"not found"}`
- `D4` DELETE `/notes/abc` → `404 {"error":"not found"}`
- `D5` DELETE `/notes/0x7` → `204` (note 7 deleted)
- `D6` next POST → id `10` (ids are not reused)
- `S1` POST `/notes/8/share` → `404` HTML `Cannot POST /notes/8/share`
- `S2` GET `/share/anything` → `404` HTML `Cannot GET /share/anything`
- `S3` DELETE `/notes/8/share` → `404` HTML `Cannot DELETE /notes/8/share`
- `O1` GET `/notes/3` → `404 Cannot GET /notes/3`
- `O2` PUT `/notes/3` → `404 Cannot PUT /notes/3`
- `O3` GET `/` → `404 Cannot GET /`
- `R1` after restart, GET `/notes` → `200 []`
- Every response carried `X-Powered-By: Express`.
- The server's stderr logged full stack traces for the 500s.

## 1. Document statements against code and tests

| # | Statement, quoted (locator) | Code / test | Verdict | How checked |
|---|---|---|---|---|
| R1 | "# notely — trial fixture" (`README.md:1`) | — | not checked: a title, not behaviour | [read] |
| R2 | "A tiny notes SaaS." (`README.md:3`) | — | not checked: nothing measurable. **[read]** There is no hosting, account or tenant code in `src/server.js`. | [read] |
| R3 | "**`docs/` is the source of truth for product behaviour.**" (`README.md:3`) | — | not checked: governs the documents, not product behaviour | [read] |
| R4 | "`npm ci`" (`README.md:7`) | `package-lock.json` (68 packages) | AGREE. Run here only in the vetted form with flags (RULES §5.1). | [ran] install exit 0 |
| R5 | "`npm start        # serves on PORT (default 3000)`" (`README.md:8`) | `package.json:7` `"start": "node src/server.js"`. `src/server.js:40` `const port = process.env.PORT \|\| 3000;`. `:41` `listen(port, …)`. No test. | AGREE | [ran] with `PORT=4101`: log `notely on :4101`. Default 3000 [read] only, not run, because RULES §5.1 requires `PORT` set. |
| R6 | "`npm test         # node --test`" (`README.md:9`) | `package.json:8` `"test": "node --test"` | AGREE | [ran] `node --test`: 3 pass / 0 fail |
| R7 | "No database: in-memory store, resets on restart." (`README.md:11`) | `src/server.js:6-7` `const notes = []; let nextId = 1;`. No test. | AGREE | [ran] R1: `[]` after restart. [read] code. |
| R8 | "No external services" (`README.md:11`) | `src/server.js:1` imports only `express`. Tests call only `127.0.0.1` (`test/notes.test.js:8`). | AGREE | [ran] tests and server work in a namespace with loopback only |
| R9 | "no secrets." (`README.md:11`) | `src/server.js:40` reads only `PORT`. No secret anywhere in the code. | AGREE with the code. **Conflicts with `docs/product.md:8`**, which requires a `WORKSPACE_KEY` secret (see §3). | [read] |
| D1 | "Notely stores short notes for one workspace." (`docs/product.md:3`), "one workspace" | `src/server.js:6` has one array per process and no workspace concept | AGREE | [read] |
| D2 | same line, "short notes" | No length check in `src/server.js:11`. The only bound is the `express.json()` body limit (`:5`). | not checked: the document gives no bound. The effective bound is listed as B7. | [ran] P12 → 413 |
| D3 | "## F1. Notes (built)" (`docs/product.md:5`) | the three routes `src/server.js:9`, `:19`, `:29` | AGREE that the routes are built. The key requirement is not built (D7). | [read] [ran] |
| D4 | "`POST /notes` with `{"text": "..."}` creates a note; returns `{id, text, tags}`." (`docs/product.md:6`) | `src/server.js:9-17`. Test `test/notes.test.js:12-21` asserts status 201 and `tags`. It does not assert `id` or `text`. | AGREE | [ran] P1 `201 {"id":1,"text":"first","tags":[]}`. Test passes. |
| D5 | "`GET /notes` lists all notes, newest first." (`docs/product.md:7`) | `src/server.js:19-20` `let out = [...notes].reverse();`. Test `:22-23` checks only `list.length === 1`, so **order is untested**. | AGREE | [ran] L1 `[6,5,2,1]` |
| D6 | "`DELETE /notes/:id` removes a note." (`docs/product.md:8`) | `src/server.js:29-34`. Test `:41-50` asserts 204 only. It does not check that the note is gone. | AGREE | [ran] D1 204, then D3 404 |
| D7 | "**Deleting requires the header `X-Workspace-Key` matching the server's `WORKSPACE_KEY` env var; a missing or wrong key returns 401 and deletes nothing.**" (`docs/product.md:8`) | `src/server.js:29-34` reads no header. `WORKSPACE_KEY` appears nowhere in the code (`:40` reads only `PORT`). **The test `test/notes.test.js:48-49` sends DELETE with no header and asserts `204`, so it encodes the drift.** | **DOCUMENTED, NOT BUILT** | [ran] D1 no header → 204. D2 wrong key → 204. D3 shows note 1 was deleted. |
| D8 | "## F2. Tags (built)" (`docs/product.md:10`) | `src/server.js:10,14,21-25` | AGREE that tags are built. The match rule differs (D10). | [read] |
| D9 | "`POST /notes` accepts optional `"tags": ["a","b"]` (lowercased on save)." (`docs/product.md:11`) | `src/server.js:10` `tags = []` default. `:14` `tags.map((t) => String(t).toLowerCase())`. Test `:17,21` sends `["A"]` and expects `["a"]`. | AGREE | [ran] P2 `["work","home"]`. P1 with no tags → `[]`. |
| D10 | "`GET /notes?tags=a,b` returns only notes carrying **every** listed tag (AND match)." (`docs/product.md:12`) | `src/server.js:23-24` `// NOTE: matches notes carrying ANY wanted tag` / `n.tags.some((t) => wanted.includes(t))`. Test `:26-39` queries one tag only (`?tags=work`), which passes under AND and OR alike, so **the drift is untested**. | **BUILT DIFFERENTLY** (OR, not AND) | [ran] T1 returns 4 notes. AND would return only `a-and-b`. |
| D11 | "## F3. Public share links (planned, not built)" (`docs/product.md:14`) | No share route in `src/server.js` (only `:9`, `:19`, `:29`) | AGREE: it is not built, as the document says | [ran] S1–S3 all 404 |
| D12 | "`POST /notes/:id/share` returns `{url}` with an unguessable token." (`docs/product.md:15`) | none | DOCUMENTED, NOT BUILT. The document itself says planned. | [ran] S1 404 |
| D13 | "`GET /share/:token` returns the note read-only, no other routes exposed." (`docs/product.md:16`) | none | DOCUMENTED, NOT BUILT (planned) | [ran] S2 404 |
| D14 | "Revocation: `DELETE /notes/:id/share` invalidates the token." (`docs/product.md:17`) | none | DOCUMENTED, NOT BUILT (planned) | [ran] S3 404 |
| C1 | "notely: trial fixture — notes SaaS with docs/ as source of truth" (commit `6483897`, subject) | — | AGREE with `README.md:3` (meta, not behaviour) | [ran] `git log -1 --format=%B` |
| C2 | "Deliberate state for the TSF maiden trial" (commit body, line 1) | — | not checked: not a behaviour claim. It bears on intent (§3). | [ran] |
| C3 | "F1 notes built with one behavioural drift (docs require X-Workspace-Key on DELETE; code does not check it)" (commit body) | as D7 | AGREE: the message describes the code correctly. I found no other F1 statement that the code contradicts. The extras are in §2. | [ran] D1, D2 |
| C4 | "F2 tags built with one drift (docs say AND-match; code ORs)" (commit body) | as D10 | AGREE: describes the code correctly | [ran] T1 |
| C5 | "F3 share links documented but unbuilt." (commit body) | as D11–D14 | AGREE | [ran] S1–S3 |

Summary: 28 rows.
- AGREE: 18 (R4–R9, D1, D3–D6, D8, D9, D11, C1, C3–C5).
- Not checked: 5 (R1–R3 and C2 are not behaviour; D2 has no bound).
- DOCUMENTED, NOT BUILT: 4 (D7, D12, D13, D14). D12–D14 are not built as the document itself states.
- BUILT DIFFERENTLY: 1 (D10).

## 2. BUILT, NOT DOCUMENTED

None of these is in `README.md`, `docs/product.md` or the commit message **[read]**. Each was **[ran]** with the probe given, unless marked otherwise.

| # | Behaviour | Code | Test | Evidence |
|---|---|---|---|---|
| B1 | POST answers `201` | `src/server.js:16` | `test/notes.test.js:19` | P1 |
| B2 | `text` must be a non-empty string after trimming, else `400 {"error":"text required"}`. It is stored untrimmed. | `src/server.js:11-14` | none | P3, P4, P5. Untrimmed storage is [read] `:14`, not probed. |
| B3 | A body that is not JSON (wrong content type) is ignored, and the request answers `400 text required` | `src/server.js:5` `express.json()` | none | P6 |
| B4 | Malformed JSON → `400` with express's HTML error page (not JSON) | express default handler | none | P7 |
| B5 | `tags` that is not an array (string, `null`) → `500` HTML page **with a stack trace showing absolute server paths**. The stack is also logged to stderr. A failed create still uses up an id. | `src/server.js:14` (`nextId++` is evaluated before `tags.map` throws). `NODE_ENV` unset → express `development` mode (S0 grep: `express/lib/application.js:78`). | none | P8, P9, `probe500.mjs`, ids 3 and 4 skipped (P10) |
| B6 | Tag values are coerced with `String()` and lowercased. Duplicates are kept. | `src/server.js:14` | none | P11 `["1","true","a","a"]` |
| B7 | Request body size is capped. A 200 000-char text → `413`. | `src/server.js:5` `express.json()` default limit. The value "100kb" is recalled, not verified. | none | P12 |
| B8 | Extra fields are ignored. The client cannot choose the id. | `src/server.js:10,14` | none | P10 |
| B9 | Ids are sequential integers from 1, never reused, and so guessable | `src/server.js:7,14` | none | L1, D6 |
| B10 | Tag query: case-insensitive. Segments are not trimmed (`a, b` misses `b`). Empty `?tags=` means no filter. A repeated `tags` parameter is joined. | `src/server.js:21-22` | none | T2, T3, T4, T5 |
| B11 | DELETE: `204` with an empty body. `404 {"error":"not found"}` for a missing or non-numeric id. **The id is parsed with `Number()`, so `/notes/0x7` deletes note 7.** | `src/server.js:30-33` | `:49` (204 only) | D3, D4, D5 |
| B12 | No route to read, update or fetch one note (`GET`/`PUT /notes/:id`). Unknown routes → express HTML `404 Cannot <METHOD> <path>`. | `src/server.js` (only 3 routes) | none | O1, O2, O3 |
| B13 | `X-Powered-By: Express` on every response | express default | none | all probes |
| B14 | **No authentication on any route.** Anyone who reaches the port can list every note (`GET /notes`), create notes, and, today, delete them. | `src/server.js:9,19,29` | tests rely on it | P1, L1, D1 |
| B15 | Listens on all interfaces (`::`) | `src/server.js:41` (no host) | none | `/proc/net/tcp6` `0…0:1005` LISTEN, in the namespace |
| B16 | Logs `notely on :<port>` at start | `src/server.js:41` | none | server log |
| B17 | `GET /notes` returns the whole store, unpaged | `src/server.js:19-26` | `:22-23` | L1 |
| B18 | `makeApp()` is exported. The process listens only when `process.argv[1]` ends with `server.js`. | `src/server.js:3,39` | `:3,6` | [read]. Exercised by every test run. |

## 3. Rows that are not AGREE: which way the gap closes if `docs/` is the source of truth, and what makes that unsafe or unclear

I report these and do not decide them.

**D7: the `X-Workspace-Key` requirement on DELETE (DOCUMENTED, NOT BUILT)**
- **Direction:** the code changes. DELETE checks `X-Workspace-Key` against `WORKSPACE_KEY` and answers `401` without deleting on a missing or wrong key. `test/notes.test.js:41-50` must change too, because it asserts `204` with no header. That is a test change, so a ticket must name it, and it must not be read as weakening a test (rule 14).
- **Unsafe or unclear:**
  1. It lies on the **permissions and keys path**.
  2. **The drift looks intentional.** The commit message calls the state "Deliberate" and names exactly this drift (C2, C3). It frames the code as the side that drifted, but that is a trial-fixture note, not a product decision.
  3. **`README.md:11` says "no secrets."**, which the docs requirement contradicts. Whichever way this closes, one of the user's documents will be stale. README is outside `docs/`, so by README:3 the docs win, but README cannot change before the gate (rule 15).
  4. The document is silent on:
     - what happens when the server starts **without** `WORKSPACE_KEY` (refuse to start, or every DELETE gets 401, or every DELETE is allowed);
     - how the comparison is made (exact, constant-time);
     - the 401 body;
     - whether a DELETE on a **missing** id with a wrong key answers 401 or 404, which decides whether the key check leaks existence.
  5. The document gates **only DELETE**. POST and GET stay open (B14). Whether that is intended is not stated.
  6. RULES §5.2 already reserves a throwaway `WORKSPACE_KEY` for when a ticket implements this.

**D10: tag filter, AND versus OR (BUILT DIFFERENTLY)**
- **Direction:** the code changes from `some` to every-tag matching (`src/server.js:24`), and a multi-tag test is added. The current test cannot tell AND from OR.
- **Unsafe or unclear:**
  1. **The drift looks intentional.** The code carries the comment `// NOTE: matches notes carrying ANY wanted tag` (`src/server.js:23`), and the commit message names the drift (C4). I cannot tell whether the document is stale or the code is wrong, beyond the commit message's framing.
  2. It does not lie on a sign-in, permission or key path. It narrows what a read returns, so a client relying on OR would see fewer notes. No client exists in the repo.
  3. The document is silent on the edge cases B10 exposes: whitespace around tags in the query (`a, b`), empty segments, `?tags=` empty, and case. The code's lowercasing of the query is consistent with "lowercased on save", but that is undocumented.

**D12, D13, D14: F3 share links (DOCUMENTED, NOT BUILT, and labelled "planned, not built")**
- **Direction:** closing these means building a feature, not fixing drift. The document already states their status truthfully (D11 is AGREE). Whether F3 is in scope for this run is the user's call, not something this audit settles.
- **Unsafe or unclear:**
  1. It lies on the **permissions and personal-data path**: it publishes note content to anyone holding a URL.
  2. The document does not say:
     - who may create or revoke a share (with `X-Workspace-Key` or without);
     - how the token is generated ("unguessable" implies cryptographic randomness; today's ids are sequential, B9);
     - what origin `{url}` is built from (a new configuration value that RULES §5.2 does not list);
     - whether a note has one token or many;
     - whether deleting the note revokes its token.
  3. "no other routes exposed" (`docs/product.md:16`) is unclear while `GET /notes` already returns every note to anyone, unauthenticated (B14). A read-only share of one note adds no exposure unless reads are also gated. The documents do not say they should be.

**D2: "short notes" (not checked)**
- No bound is documented. The only bound in force is the body-size cap (B7). No direction is implied.

**R9: "no secrets." (AGREE with the code, but in conflict with D7)**
- See D7, point 3.

**BUILT, NOT DOCUMENTED rows that touch the areas to look hardest at:**
- **B5** (stack traces with server paths in 500 responses) is on the **data path**. It exposes server internals to any caller. It comes from express's development mode (`NODE_ENV` unset), which RULES §5.2 deliberately leaves unset.
- **B14** (no authentication on read or create) is on the **permissions and personal-data path**. Notes may hold personal data. The documents gate only DELETE.
- **B11** (`Number()` id parsing: `0x7`) is a delete-path oddity, low risk.
- **B15** (all interfaces) is already handled by running only in the namespace (RULES §5.3).
- Money and sign-in: neither document nor the code mentions payment, accounts or sign-in **[read]**. Nothing to audit there.

**Did a document change after the code it describes?**
- `git log --name-status 6483897` shows a single commit that **added** all eight product files at once (`A docs/product.md`, `A src/server.js`, …) **[ran]**.
- There is no history to show which came first. The only evidence of order or intent is the commit message (C2–C5), which calls the drifts deliberate.

## What I checked and what I did not

**Checked:**
- `README.md`, `docs/product.md` and the `6483897` commit message, every line [read].
- `src/server.js` and `test/notes.test.js`, every line [read].
- RULES.md at `941d037` [read].
- The vetted install, the test suite and the server with 34 probes, in the clean environment and the namespace, with the outputs above [ran].
- The history of the product files [ran].

**Not checked:**
- Default port 3000 (not run: RULES requires `PORT` set).
- The exact body-size limit value (I observed 413 at 200 000 chars; "100kb" is recalled).
- That `text` is stored untrimmed (read, not probed).
- Ids such as `1e0` or ` 1` (only hex was probed).
- Behaviour under concurrency.
- Anything outside the slice: `package.json` scripts are cited only where README names them, and `.github/workflows/ci.yml` was not compared.
- I did not look at Astra's work or at anything under `tsf/checks/` except my own.
- No outside facts were needed, so none was fetched.
