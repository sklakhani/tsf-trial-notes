# notely — specification, cycle 1

Revision: r4 (run 5: r3, frozen in run 5 S9, with the user's rewording of the docs line after the blessing). r3 was r2, frozen in run 3 S9, with the user's answer A-3 option 2 applied. Product baseline: `main` at `6483897296073e80c839399b5d5ac68f472f01cb`. Every requirement traces to the input or to a numbered entry in `tsf/spec/TRACE.md`.

**Changes in r4.** The user chose, after the blessing of r3, to reword their `docs/product.md` F2 line (`tsf/source/2026-12-12-run5-review.md`, last section; D-28, "Revised in r4"). §3's change 3 now inserts: "A `tags` value the server cannot read (a `tags` in the body that is not a list, or a list element or `?tags` value that cannot be turned into text) answers 400 `{"error": "invalid tags"}`." Behaviour is unchanged (D-28). §7.2 now points to §16 step 2 for what the boundary forwards. Nothing else changes.

**Changes in r3.** The user answered A-3 on 2026-12-12 (run 5, REVIEW 1 of 3) with option 2: "also fix the malformed tags 500; a malformed tags value in the body or in the query returns 400 with no stack and no server paths; a Should requirement; every other old route and behaviour stays as the code has it" (`tsf/ASSUMPTIONS.md`, A-3, Reviewed). D-28 fixes what "malformed" means, and D-29 says a refused request uses up no id. D-28 and D-29 are supervisor decisions that the user confirmed on 2026-12-12, before the freeze, adding one line to `docs/product.md` F2 (D-28, revised; `tsf/source/2026-12-12-run5-review.md`, the section 'QUESTION FOR YOU (S9, before the freeze)'). r3 applies that answer and, separately, updates review-status wording; nothing else:
- LATER-1 moves to In, as IN-9. R-56 becomes a Should, with executable criteria, and moves to §6.4.
- R-48 and R-49 (the kept 500s) are withdrawn. Their ids are kept and not reused.
- R-38.4 gets a new control on an old route. Controls for R-43.4, R-44, R-50 and R-51 are added to R-56.
- A-3's status wording is updated wherever A-3 is named (reviewed 2026-12-12 (run 5), option 2).
- A-5's status wording is updated wherever A-5 was called unreviewed (§2, §6.3 R-22, §§7, 8, 10, 11, 12, 13.3, 14, 15, 15.4, 16, glossary). This is status wording only, from A-5's review in run 4; no behaviour change.
- §1, §3, §4, §5, §6, §7, §8, §10, §11, §12, §13, §14, §15, §16 and §17 follow, and so does TRACE; §2 and §9 change in status wording only. `docs/product.md` F2 gains one line, through §3's change 3: "A `tags` value the server cannot read (a `tags` in the body that is not a list, or a list element or `?tags` value that cannot be turned into text) answers 400 `{"error": "invalid tags"}`." (D-28, revised). Every other old route and behaviour stays as r2 has it, except that a refused malformed-tags request no longer uses up an id (D-29).

## 1. Summary

**What this cycle is for.** This was the factory's assumption A-1 (`tsf/ASSUMPTIONS.md`), and the user has since chosen it:

> "options 1 and 3 together ... Make the code match docs/product.md: deleting a note needs the X-Workspace-Key header and returns 401 without it or with a wrong one; the tag filter matches notes that carry every listed tag. And build F3, the public share links. Nothing else changes: the other behaviours stay as the code has them for now, and the specification will decide the details I have not." (`tsf/source/2026-12-10-run2-A1-answer.md:12`, 2026-12-10, run 2)

notely is "A tiny notes SaaS" (`README.md:3`) that "stores short notes for one workspace" (`docs/product.md:3`). It is an HTTP JSON API, and its notes are kept in memory and lost on restart (`README.md:11`). `docs/` is its source of truth (`README.md:3`).

This version makes three changes and one fix, and nothing else (A-3), apart from two consequences stated where they arise: under `/share/` a JSON body is no longer parsed (§3, the B04 and B07 row; D-23), and a refused malformed-tags request uses up no id (D-29):

1. **Deleting a note needs the workspace key** (`docs/product.md:8`). The `X-Workspace-Key` header must match the server's `WORKSPACE_KEY`; otherwise the answer is 401, and nothing is deleted.
2. **The tag filter matches every listed tag** (`docs/product.md:12`), not any of them.
3. **Public share links** (`docs/product.md:14–17`). A note can be given a link with an unguessable token. The link shows that one note to anyone holding it, until the link is revoked.
4. **A malformed `tags` value answers 400** `{"error": "invalid tags"}`, with no stack and no server paths, in the body of `POST /notes` or the query of `GET /notes`, instead of today's 500 (A-3 option 2; D-28, D-29; R-56).

It is for whoever keeps notes in the workspace, for the operator who runs the server and holds the key, and for people outside the workspace who are sent a link (A-2). It works when each of the three changes, and the fix, can be shown by a test that fails on today's code, and everything else behaves as before, except that a refused malformed-tags request no longer uses up an id (D-29).

## 2. Users and roles

There are three kinds of caller (A-2, option 1, a model the supervisor inferred from the routes; the people it means are the user's to say). There are no accounts: "no statement or code about payment, accounts or sign-in exists" (`tsf/spec/DRIFT.md:195`). The server tells callers apart only by what a request carries: the matching key on `DELETE /notes/:id` (`docs/product.md:8`), or a token in `/share/<token>` (`docs/product.md:15`). It does not know who sends a request.

| Role | Who | What it may do | What it holds |
|---|---|---|---|
| **Workspace caller** | Anyone who can reach the API. A-5 assumes this means the workspace's own people, behind a boundary the operator sets outside the app. | Create notes (`docs/product.md:6`); list and filter them (`docs/product.md:7, 12`); create and revoke share links with no key (D-3). | Nothing. These routes take no credential (DRIFT B14, kept by A-3; D-3). |
| **Operator** | Runs the server process, sets `WORKSPACE_KEY`, and puts the boundary in place (A-2, A-5) | Everything a workspace caller may do, plus rotating the key (D-2) | `WORKSPACE_KEY`, the only configured secret (D-11). Share tokens are secrets too, held by whoever has a link (section 8) |
| **Link reader** | A person outside the workspace who has been sent a share link (`docs/product.md:14`, "Public") | Read the one shared note: `GET /share/:token` (`docs/product.md:16`). Under A-5, no other route reaches it. | The link: `/share/<token>` (D-4), with the server's **public** address in front. The operator publishes that address to the workspace's callers (D-4; section 16); behind A-5's boundary it is not the address they use to reach the API. |

**Deleting.** Any caller holding the matching key can delete a note (`docs/product.md:8`). The operator holds the key, but the server checks the key, not the person. The roles may overlap: an operator is also a workspace caller, and anyone may also hold a link.

**The boundary.** It is an assumption about where the server runs. It sits outside the app, and the factory does not build it (A-5, URGENT, the user's call, reviewed 2026-12-12 (run 4), kept, option 1; OUT-4). The roles' reach depends on it and on D-3:
- If the user chooses A-5 option 2 instead, creating and listing notes need the key.
- Under D-3, creating and revoking links would then need the key too.
- The workspace caller role would then collapse into the key holder.

## 3. Baseline

**What this version builds on.** The default branch `main` at `6483897296073e80c839399b5d5ac68f472f01cb` holds the whole product:

| Path | What it is |
|---|---|
| `README.md` | How to run it. Line 3 names `docs/` as "the source of truth for product behaviour". Line 11 reads "No database: in-memory store, resets on restart. No external services, no secrets." |
| `docs/product.md` | The product's behaviour: F1 notes, F2 tags (both "built"), F3 public share links ("planned, not built"). |
| `src/server.js` | The whole app: `makeApp()` with three routes over an in-memory array, and the entry block that listens on `PORT`. |
| `test/notes.test.js` | Three tests (create and list; one-tag filter; delete without a key). |
| `package.json`, `package-lock.json` | Express declared as `^4.19.2` and locked at 4.22.3, with 67 other packages; `npm start`, `npm test`. Protected (RULES §4). |
| `.github/workflows/ci.yml` | One workflow on `pull_request`: `npm ci` and `npm test` on Node 22. Protected. |

**Where the documents and the code disagree** (the audit, `tsf/spec/DRIFT.md`, with the user's choice of which side stands, A-1):

| DRIFT row | The documents say | The code does | What this version does |
|---|---|---|---|
| D06 | Deleting needs `X-Workspace-Key` matching `WORKSPACE_KEY`; else 401 (`docs/product.md:8`) | Reads no key; deletes without one (`src/server.js:29–34`) | The code changes to match (section 6.1, and R-68, R-69) |
| D08 | The tag filter matches **every** listed tag (`docs/product.md:12`) | Matches **any** (`src/server.js:23–24`) | The code changes to match (section 6.2) |
| D10–D12 | F3: create, read and revoke a share link (`docs/product.md:15–17`) | Not built | Built (section 6.3) |
| M08 | `README.md:11` "no secrets" against `docs/product.md:8`'s key | — | `README.md` changes (below) |
| B04, B07, B11, B12, B14, B16, B18 | Not mentioned | Built behaviour no document mentions | Changed by design, and only as far as the three changes need: under `/share/` only, a malformed or oversized JSON body no longer answers 400 or 413, because the parser does not run there (B04, B07; D-23); a missing key answers 401 before a missing note's 404 (B11; D-2); three new routes (B12); `DELETE` now needs the key (B14); the D-1 warning line at startup (B16); `makeApp` takes options (B18; D-20) |
| B05, and its query twin `?tags[toString]=x` (RESEARCH O-B8, O-B9) | Not mentioned | A malformed `tags` value makes the handler throw: `500` with a stack page and server paths. In the body: a string or `null` (observed); in the query: `?tags[toString]=x` (observed) | Fixed (A-3 option 2, the user's call, reviewed 2026-12-12 (run 5)). Exactly the `tags` values that make today's handlers throw now answer `400 {"error": "invalid tags"}`, with no stack and no file path, and use up no id (D-28 option A, D-29; R-56). Every other `tags` value is read (parsed and converted) as today, and matched with AND (R-15 to R-20). `docs/product.md` F2 gains one line saying so (§3 change 3; D-28, revised) |
| The other B rows (B01–B03, B06, B08–B10, B13, B15, B17), and B04 and B07 outside `/share/` | Not mentioned | Built behaviour no document mentions | Kept as it is (A-3, the user's call, reviewed 2026-12-12 (run 5), option 2; section 6.4) |

**Changes the documents need.** Each lands with the ticket that builds what it describes, as that ticket's first commit (D-26; rule 15; D-11; R-54, R-55). The wordings below are the specification's. The Builder copies them exactly, and a reviewer checks them by diff.

1. **`README.md:11`**, with the delete-key ticket. The line becomes:

   ```
   No database: in-memory store, resets on restart. No external services. One setting holds a secret: `WORKSPACE_KEY`, the key that allows deleting notes.
   ```

2. **`docs/product.md`, after the bullet that begins "- `DELETE /notes/:id` removes a note."** (line 8 at the baseline), with the delete-key ticket. Insert this line:

   ```
   - If `WORKSPACE_KEY` is unset, empty, has leading or trailing spaces, or has a character outside printable ASCII (a space is allowed only between characters), every delete that reaches the route returns 401 and the server prints one warning at startup. A delete that reaches the route carrying the header more than once returns 401. Every 401 carries `WWW-Authenticate: Workspace-Key realm="notely"` and the body `{"error": "unauthorized"}`. Without the right key, a missing note also returns 401.
   ```

3. **`docs/product.md`, after the bullet that begins "- `GET /notes?tags=a,b`"** (line 12 at the baseline), with the tag ticket; its last sentence lands with the ticket that builds R-56, if that is a different ticket (D-26). The parsing this line describes is unchanged (D-9). Insert:

   ```
   - The `tags` list is read as given: split on commas and lowercased, not trimmed; an empty piece asks for the empty tag, so `?tags=a,` matches only notes carrying both `a` and the empty tag. An empty `tags` means no filter. A `tags` value the server cannot read (a `tags` in the body that is not a list, or a list element or `?tags` value that cannot be turned into text) answers 400 `{"error": "invalid tags"}`.
   ```

4. **`docs/product.md`, the F3 heading** (line 14 at the baseline), with the share-link ticket. The heading becomes:

   ```
   ## F3. Public share links (built)
   ```

5. **`docs/product.md`, after the bullet that begins "- Revocation:"** (the last F3 bullet, line 17 at the baseline), with the share-link ticket. Insert:

   ```
   - Anyone who can reach these routes may create or revoke a link. They are meant to sit behind the operator's boundary, which exposes only `GET` and `HEAD` on `/share/<token>` to the public. `{url}` is a path, `/share/<token>`, to be put after the server's public address; the token is 32 random bytes in base64url. A note has at most one live link: sharing it again returns the same url. Deleting a note revokes its link. Links live in memory and end on restart; a revoked token is forgotten and could only come back if the same random value were drawn again, which is negligible. An unknown or revoked link returns 404 `{"error": "not found"}`. Every response under `/share/` carries `Cache-Control: no-store`, `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex`; the 201 and 200 answers to `POST /notes/:id/share` carry `Cache-Control: no-store`.
   ```

## 4. Scope

### 4.1 In

| # | What | Reason |
|---|---|---|
| IN-1 | `DELETE /notes/:id` checks `X-Workspace-Key` against `WORKSPACE_KEY`: 401 and nothing deleted on a missing or wrong key (R-1, R-3, R-4) | `docs/product.md:8`; the user's choice, A1:12 |
| IN-2 | The edges of that check: unset or empty key and the startup line (D-1); a key that cannot be matched, treated as unset (D-16); repeated header, comparison, key checked before lookup, the 401 body (D-2); the `WWW-Authenticate` challenge (D-12); no lockout or rate limit (D-17). R-5 to R-14, R-68, R-69. | The input leaves them open; the user delegated them to the specification (A1:12) |
| IN-3 | `GET /notes?tags=a,b` returns only notes carrying every listed tag; the list of tags is read as today (D-9). R-15 to R-20. | `docs/product.md:12`; A1:12 |
| IN-4 | `POST /notes/:id/share`, `GET /share/:token` and `DELETE /notes/:id/share` (R-21, R-24, R-26) | `docs/product.md:15–17`; A1:12 ("build F3") |
| IN-5 | Their edges, R-22 to R-39, R-70 and R-71: who may call them (D-3), a path as the url (D-4), one live link per note, and that revoked tokens are not remembered (D-5), the token (D-6), the response (D-7), status codes and reading `:id` (D-8), the headers (D-13), errors on the three new routes (D-14), `no-store` on the create answer (D-24), no body parsing under `/share/` (D-23), lifetime in memory (A-4) | The input leaves them open; A1:12 |
| IN-6 | The existing test `delete removes a note` changes to send the key; new tests cover a missing and a wrong key (R-2) | D-10 (ruling under rule 14) |
| IN-7 | `docs/product.md` and `README.md` are updated after the gate, word for word as section 3 gives it, each change with the ticket that builds what it describes (D-11, D-26; R-54, R-55) | D-11; `README.md:3` (docs are the source of truth); DRIFT M08 |
| IN-8 | Today's behaviour outside the three changes and the fix of IN-9, kept and made testable: creating and listing notes, input validation, tag storage, ids and restart, deleting by `Number()` id, and the observed frozen failures that the fix does not reach. R-12, R-13 and R-40 to R-53, without R-48 and R-49, which are withdrawn in r3. | "Nothing else changes: the other behaviours stay as the code has them for now" (A1:12); A-3 option 2, "every other old route and behaviour stays as the code has it"; D-15; D-27 |
| IN-9 | A malformed `tags` value answers `400 {"error": "invalid tags"}`, with no stack and no file path, instead of 500. In `POST /notes` with valid `text`: a `tags` that is present and not an array, or an array with an element that cannot be turned into text. In `GET /notes`: a `tags` query value that cannot be turned into text. Exactly the values that answer 500 today (D-28 option A). Nothing is created and no id is used up (D-29). R-56. (LATER-1 in r2.) | A-3 option 2, the user's words: "also fix the malformed tags 500; a malformed tags value in the body or in the query returns 400 with no stack and no server paths; a Should requirement" (`tsf/ASSUMPTIONS.md`, A-3, Reviewed); DRIFT B05; RESEARCH O-B8, O-B9; D-28, D-29 |

### 4.2 Out

| # | What | Reason |
|---|---|---|
| OUT-1 | Accounts, sign-up, sign-in, users | Not in the input (`tsf/spec/DRIFT.md:195`); A-2. It would be a new cycle (A-2, "If wrong"). |
| OUT-2 | A key on creating or listing notes, or on creating and revoking links | The freeze, "Nothing else changes" (A1:12; A-3 option 2 keeps it: "every other old route and behaviour stays as the code has it"); A-5 option 1; D-3 option A. It becomes Later if the user picks A-5 option 2. |
| OUT-3 | Any store that survives a restart (a database) | `README.md:11` "No database"; A-4 |
| OUT-4 | Configuring the network boundary (reverse proxy, firewall) | The factory deploys and configures nothing (RULES rule 3). It is a written step for the operator (A-5), in section 16. |
| OUT-5 | Setting `NODE_ENV` or any deployment setting | RULES §5.2, rule 3; RESEARCH O-B8 |
| OUT-6 | A `robots.txt` | It would hide `noindex` from crawlers (D-13; RESEARCH O-B11) |
| OUT-7 | Trimming spaces or dropping empty pieces in `?tags=` | D-9 option B, not chosen: it would be a second change (A1:12) |
| OUT-8 | Any new dependency; Express 5; a different Node line this cycle | RULES rule 17; A-6; RESEARCH O-B15, O-B17 |
| OUT-9 | Fixing any other behaviour the audit found (DRIFT B01–B18), unless listed In. B05 and its query twin are In (IN-9); any `tags` value that does not answer 500 today, such as `?tags[x]=1` (`200 []` unless a note carries the tag `[object object]`, as today) or `[1, true]` (stored as `["1", "true"]`), is read (parsed and converted) as today, and matched with AND (R-15 to R-20) (D-28) | The freeze, A-3 option 2: "every other old route and behaviour stays as the code has it". The known weaknesses are listed under Later. |

### 4.3 Later

These are recorded so that they are not lost. None is built this cycle.

| # | What | Reason it is Later, not In |
|---|---|---|
| LATER-1 | Moved to In in r3 as IN-9 (A-3 option 2). The id is kept and not reused. | A-3, reviewed 2026-12-12 (run 5), option 2 |
| LATER-2 | The key on listing notes, on creating notes, and (by D-3) on creating and revoking links (R-57 to R-59) | DRIFT B14; A-5 option 2, the user's call and urgent ("If wrong: … 2 is one more ticket", A-5) |
| LATER-3 | Move to the next Node LTS before Node 22's end of life on 2027-04-30 (R-60) | A-6; RESEARCH O-B1 |
| LATER-4 | Stop sending `X-Powered-By: Express` (R-61) | DRIFT B13; the freeze (A-3) |
| LATER-5 | A limit on how many notes the store holds (R-62), and on how many `GET /notes` returns (R-63) | Raised by the S2 consultant (A-3, "Consultant"); DRIFT B17; the freeze |
| LATER-6 | More than 1000 repeated `tags` parameters are refused, instead of silently cut to 1000 (R-64) | A-3; RESEARCH O-B9 |
| LATER-7 | Several live links per note, each revocable alone (R-65) | D-5 options B and C, not chosen. The W3C capability-URL draft advises several (RESEARCH, "One versus many links"). |
| LATER-8 | Links that expire after a set time (R-66) | D-6 chose no expiry. Suggested by the W3C draft (RESEARCH O-B11). |
| LATER-9 | An absolute `{url}` from a configured public address (R-67) | D-4 option B, not chosen |

## 5. Flows

This product has no screens: it is an HTTP JSON API (`docs/product.md:6–17`). Each step therefore names the **route** called and the **response** seen. Where a failure below is an observed example, it says so, and it promises nothing broader.

### 5.1 Signing up and signing in

- **Signing up: not applicable**, because there are no accounts. Nothing in the input creates a user (`tsf/spec/DRIFT.md:195`; A-2; OUT-1).
- **Signing in: not applicable**, because there is no session. The only credential is the workspace key, sent with each delete request in the `X-Workspace-Key` header (`docs/product.md:8`). A link reader's only credential is the token in the link (`docs/product.md:15`).

### 5.2 Operator

1. **Start the server.** Run `npm start` (`README.md:8`), with `PORT` and `WORKSPACE_KEY` set in the environment.
   - Sees `notely on :<port>` on standard output, as today (`src/server.js:41`).
   - *Fails:* `WORKSPACE_KEY` is unset or empty, or has leading or trailing whitespace, or contains a character outside printable ASCII (a key that does not match for any normal client, D-16). The server still starts and writes `notely: WORKSPACE_KEY is not set or is not usable (no leading or trailing spaces, printable ASCII only); deleting notes is disabled` to standard error. Every delete that reaches the route then answers 401 (D-1, D-16; R-7 to R-10, R-68, R-69); step 3 lists the failures that come before the route.
2. **Set the boundary.** Make the API reachable only by the workspace's own people, and expose to the public only `GET` and `HEAD` on `/share/<token>` (A-5; section 16).
   - The factory does not build this (OUT-4).
   - **Publish the server's public address** to the workspace's callers, who put it in front of each share path they send (D-4; §16 step 2).
   - *Fails:* if the boundary is missing, anyone holding a link can call `GET /notes` and read every note. The token then protects nothing (A-5, "Why it matters").
3. **Delete a note.** `DELETE /notes/:id` with `X-Workspace-Key: <key>`.
   - Sees `204`, empty body. The note is no longer in `GET /notes` (R-1).
   - The note's share link, if any, stops working; other notes' links do not (D-8; R-30).
   - The id is read with `Number()`, as today: `0x7` is note 7 (DRIFT B11; R-13).
   - *Fails:*
     - **Before the route, as today:** an id that cannot be decoded (`DELETE /notes/%E0%A4%A`) answers `400` with a stack page, and a malformed or oversized JSON body answers `400` or `413` from the JSON parser (A-3; RESEARCH O-B8, O-B10; S7 x9 and S9 x12). The key is not checked for these, and nothing is deleted.
     - No header, a wrong key, or a key that differs only in case: `401`, body `{"error": "unauthorized"}`, header `WWW-Authenticate: Workspace-Key realm="notely"`. Nothing is deleted (R-3, R-4). Every 401 from this route carries that body and that header (R-14).
     - A key header with spaces around it matches: Node trims header values before the app sees them (RESEARCH O-B5; x12).
     - The header appears more than once in the request: `401` before any comparison (D-2; R-5).
     - The key is not set on the server: `401` (R-7, R-8).
     - The right key but no such note: `404 {"error": "not found"}`, as today (`src/server.js:31`; R-12).
     - Without the right key, a missing note also answers `401`, never `404` (D-2; R-11).
4. **Rotate the key.** Change `WORKSPACE_KEY` and restart the server (D-2).
   - *Consequence:* a restart empties the store. Every note and every share link is lost (`README.md:11`; A-4; R-32, R-47). This is today's behaviour, and it is stated so the operator is not surprised.
5. **Lose access** (the key is forgotten or leaked). The same as step 4: set a new key and restart.
   - A leaked key lets its holder delete any note until the restart.
   - There is no lockout, no rate limit and no log of failed attempts. How strong the key is, is the operator's choice, with the advice in section 16 (D-17).
   - There is no other way back in: there is no account to recover (5.1).
6. **Revoke a link on someone's behalf.** As a workspace caller, 5.3 step 6. No key is needed (D-3).

### 5.3 Workspace caller

1. **Create a note.** `POST /notes` with `{"text": "...", "tags": [...]}`, and no key (R-40).
   - Sees `201` and `{id, text, tags}` (`docs/product.md:6, 11`):
     - `text` is kept exactly as sent, surrounding spaces included (R-42);
     - tags are stringified and lowercased, with duplicates and empty tags kept (R-44);
     - omitted `tags` gives `[]` (R-41);
     - other fields are ignored, and the id is always the server's own (R-45).
   - *Fails* (`text` is checked first):
     - Missing, blank or non-string `text`: `400 {"error": "text required"}`, whatever `tags` holds (`src/server.js:11–12`; R-43).
     - Valid `text` with a malformed `tags`: `400 {"error": "invalid tags"}`, with no stack and no file path. Malformed means a `tags` that is present and not an array (a string, `null`, a number, a boolean, an object), or an array with an element that cannot be turned into text (for example `[{"toString": 1}]`): exactly the values that answer `500` today (A-3 option 2; D-28; R-56). Nothing is created, and no id is used up: the next note gets the id it would have had (D-29).
     - Every other `tags` is read (parsed and converted) as today: array elements of any other kind are stringified and lowercased (R-44), and later matched with AND (R-15 to R-20).
     - A malformed JSON body (for example `{`): `400` with a stack page, from the JSON parser, as today (R-71.3).
     - A JSON body over 102,400 bytes: `413`. This was observed with `express.json`'s default limit (RESEARCH O-B10; R-51).
2. **List notes.** `GET /notes`, no key. Sees `200`: all notes, newest first, or `[]` when there are none (`docs/product.md:7`; R-46).
3. **Filter by tags.** `GET /notes?tags=a,b`.
   - Sees `200`, only the notes carrying both `a` and `b`, newest first (`docs/product.md:12`; R-15).
   - The tag list is read as today (D-9):
     - absent, or `?tags=`, means no filter (R-16);
     - `A` matches `a` (R-17);
     - spaces are kept (R-18);
     - `a,` also asks for the empty tag (R-19);
     - `?tags=a&tags=b` is read as `a,b` (R-20).
   - *Fails:* a `tags` query value that cannot be turned into text, for example `?tags[toString]=x`, gives `400 {"error": "invalid tags"}`, with no stack and no file path, instead of today's `500` (A-3 option 2; D-28; R-56).
   - *Observed today and kept:*
     - `?tags[x]=1` gives `[]` unless a note carries the tag `[object object]`, as today (R-50; D-28: it is not a `500` today, so it stays);
     - more than 1000 `tags` parameters are cut to 1000 (RESEARCH O-B9; LATER-6).

     Other unusual query shapes that do not fail today are read (parsed and converted) as today, matched with AND (R-15 to R-20), and are not promised a particular result.
4. **Share a note.** `POST /notes/:id/share`, with no key (D-3; R-22).
   - Sees `201 {"url": "/share/<token>"}` (D-4, D-6, D-8; R-21).
   - If the note already has a live link: `200` with the same url (D-5; R-27).
   - Both answers carry `Cache-Control: no-store`, because they hold the token (D-24; R-70).
   - *Fails:*
     - No such note, or an `:id` that is not a number of an existing note: `404 {"error": "not found"}` (D-8; R-33, R-34).
     - A path that cannot be decoded, or an error inside the route: `404 {"error": "not found"}`, no stack (D-14; R-37, R-38).
   - *Edges.* `OPTIONS /notes/:id/share` answers `200` with `Allow: POST,DELETE`, from Express itself. A wrong method on a well-formed `/notes/:id/share` (for example `PUT /notes/1/share`) is not a share route: it reaches the JSON parser and the old app as today, so a bad body answers `400` or `413` with a stack, and otherwise Express's HTML 404 (A-3; x10, x12). A wrong method on a malformed path answers the share router's 404 JSON (D-22).
5. **Send the link.** The caller puts the server's **public** address, which the operator publishes to the workspace's callers (D-4; section 16), in front of the path, and sends it to the reader. Behind A-5's boundary, that is not the address the caller used to reach the API. This happens outside the API.
   - *Limit:* once sent, the link may be copied, forwarded or previewed by a chat bot. Revoking cannot recall those copies (D-13; RESEARCH, "Link expansion" and Discord #1663).
6. **Revoke a link.** `DELETE /notes/:id/share`, with no key (D-3; R-22).
   - Sees `204`. From then on, the old link answers `404`; other notes' links keep working (`docs/product.md:17`; D-8; R-26, R-29).
   - *Fails:* no such note, or no live link, gives `404 {"error": "not found"}` (D-8; R-33). A path that cannot be decoded, or an error inside the route, gives `404 {"error": "not found"}`, no stack (D-14; R-37, R-38).
7. **Share again after revoking.** As step 4. Sees `201` and a new url. The old url answers `404`: its token was removed and is not remembered, and it could work again only if the same 256-bit value were drawn again, a negligible chance, not zero (D-5; R-28). If a forgotten token were drawn again for another note, the old link would show that other note. The odds are 1 in 2^256 per draw, for each forgotten token (D-5, D-6, as kept).
8. **Try to delete without the key.** `DELETE /notes/:id` gives `401`, and the note stays (R-3).
9. **Lose access.** A workspace caller holds nothing to lose. It loses access only if the operator's boundary shuts it out (A-5).

### 5.4 Link reader

1. **Open the link.** `GET /share/<token>`, through the public path the operator exposes (A-5).
   - Sees `200` and the note as `{id, text, tags}`, and nothing else (`docs/product.md:16`; D-7; R-24).
   - Every answer on this route carries `Cache-Control: no-store`, `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex` (D-13; R-36).
   - *Fails:*
     - The token was never issued, was revoked, or its note was deleted, or the server has restarted since: `404 {"error": "not found"}` with the same headers (D-5, D-7, D-8, A-4; R-25, R-26, R-30, R-32).
     - The path cannot be decoded (for example `%E0%A4%A`), or an error is raised inside the route: `404 {"error": "not found"}`, no stack, with the same headers (D-14; R-37, R-38).
     - The token's letters are changed in case: `404`. A path written `/SHARE/<token>` still works (D-6; R-35).
   - *Edges.* The token is compared as Express decodes the path, so a percent-encoded spelling of the same characters (`%41` for `A`) and a trailing slash still open the link (D-6; R-35.4, R-35.5). No body is parsed on any path under `/share/`, so body parsing cannot reject a request there (D-23; R-71). A conditional `GET` whose `If-None-Match` matches the answer's ETag (the weak ETag `res.json` sets) may answer `304`, with the same three headers (x12).
2. **Lose access.** The link stops working when it is revoked (5.3 step 6), when its note is deleted (5.2 step 3), or when the server restarts (5.2 step 4). The reader sees `404` and cannot tell which. That is intended: one answer for every link that does not work (D-14).
   - The server keeps live tokens only; a revoked token is removed and not remembered. It could work again only if the same 256-bit value were drawn again, in the same process or after a restart: negligible, not zero (D-5).
3. **Try any other route.** Under A-5, the boundary stops it before the server. The share feature itself adds no route beyond the three in `docs/product.md:15–17`, and removes none (D-7; R-39).

## 6. Requirements

### Priorities

- **The gate builds every Must and every Should requirement in this cycle.**
- **Must** is the smallest set that makes the three changes real and keeps what works today working.
- **Should** is an edge that an entry has settled. It is required this cycle, not optional.
- **Later** is recorded and never built in this cycle. Its criteria are illustrative: they depend on a decision not yet taken, and none of them is an executable test.

### How criteria are written

- Each criterion is self-contained. A behaviour criterion states:
  - the server's state: the notes and links that exist, and its `WORKSPACE_KEY` where the key matters to the result;
  - the request;
  - the exact status, and the body where the criterion asserts it.
- A review-only criterion is marked as such ("when it is reviewed"; §15.2's review list) and names what the reviewer checks, not a request.
- "A server started with `WORKSPACE_KEY=k`" means `makeApp` (`src/server.js:3`) given the key `k` as its option (D-20; `makeApp` never reads the environment), or `node src/server.js` started with `WORKSPACE_KEY=k` in its environment where startup output matters. "A server with `WORKSPACE_KEY` unset" means `makeApp` given no key.
- "Note 1 `{"text": "one", "tags": ["a"]}`" means a note created by `POST /notes` with that body on that server, which received id 1.
- An observed example promises that example, and nothing broader.
- Where section 15 restates a criterion differently, section 6 governs.

### 6.1 Deleting a note needs the workspace key

**R-1 (Must): Delete with the matching key removes the note.** `docs/product.md:8`; A1:12.
- **R-1.1** Given a server started with `WORKSPACE_KEY=k`, holding note 1 `{"text": "one"}` and no other note, when `DELETE /notes/1` is sent with `X-Workspace-Key: k`, then the status is `204` with an empty body, and a following `GET /notes` returns `[]`.

**R-2 (Must): The existing delete test sends the key and checks the note is gone.** D-10 (ruling under rule 14).
- **R-2.1** Given `test/notes.test.js` after the change, when `node --test` runs, then the test `delete removes a note` passes. It starts the server with a key, sends `X-Workspace-Key` with that key, expects `204`, and checks that `GET /notes` no longer lists the note.

**R-3 (Must): Delete without the header is refused and deletes nothing.** `docs/product.md:8` ("a missing … key returns 401 and deletes nothing").
- **R-3.1** Given a server started with `WORKSPACE_KEY=k`, holding note 1 `{"text": "one"}`, when `DELETE /notes/1` is sent with no `X-Workspace-Key` header, then the status is `401`, and a following `GET /notes` returns note 1.

**R-4 (Must): Delete with a wrong key is refused and deletes nothing.** `docs/product.md:8` ("a … wrong key returns 401 and deletes nothing"); D-2.
- **R-4.1** Given a server started with `WORKSPACE_KEY=k`, holding note 1, when `DELETE /notes/1` is sent with `X-Workspace-Key: wrong-key-of-other-length`, then the status is `401` (not `500`), and a following `GET /notes` returns note 1.
- **R-4.2** Given a server started with `WORKSPACE_KEY=secret`, holding note 1, when `DELETE /notes/1` is sent with `X-Workspace-Key: SECRET` (the right key, differing only in case), then the status is `401`, and note 1 is still listed.
- **R-4.3** Given a server started with `WORKSPACE_KEY=k`, holding note 1, when `DELETE /notes/1` is sent with an `X-Workspace-Key` header whose value is empty, then the status is `401`, and note 1 is still listed.

**R-5 (Should): A request carrying the key header more than once is refused before any comparison.** D-2, as ruled 2026-12-11: counted from the raw request headers.
- **R-5.1** Given a server started with `WORKSPACE_KEY=k`, holding note 1, when `DELETE /notes/1` is sent with two header lines `X-Workspace-Key: k`, then the status is `401`, and note 1 is still listed.
- **R-5.2** Given a server started with `WORKSPACE_KEY="k, k"`, holding note 1, when `DELETE /notes/1` is sent with two header lines `X-Workspace-Key: k` (which Node would join into `k, k`, RESEARCH O-B5), then the status is `401`, and note 1 is still listed.
- **R-5.3** Given a server started with `WORKSPACE_KEY="k, k"`, holding note 1, when `DELETE /notes/1` is sent with one header line `X-Workspace-Key: k, k`, then the status is `204`, and note 1 is gone. This is the control: a single exact header matches.

**R-6 (Must): The key is compared exactly, through SHA-256 digests and `crypto.timingSafeEqual`.** D-2.
- **R-6.1** Given the delete handler's code, when it is reviewed, then it does the following, in this order:
  1. it answers 401 if `WORKSPACE_KEY` is unset or empty (D-1), or has leading or trailing whitespace or a character outside printable ASCII (D-16);
  2. it answers 401 if the raw headers carry `X-Workspace-Key` more than once (R-5);
  3. it answers 401 if the header is missing;
  4. otherwise it computes SHA-256 of the header value and compares it with the SHA-256 of the configured key, which `makeApp` computed once when it was built (section 13.2), using `crypto.timingSafeEqual`, and answers 401 when they differ.

  The comparison is never `===` on the raw values, and never `timingSafeEqual` on the raw values. The criterion claims only that the digest comparison is timing-safe. It does not claim the whole operation is constant-time (RESEARCH O-B4).

**R-7 (Must): With `WORKSPACE_KEY` unset, every delete is refused.** D-1.
- **R-7.1** Given a server started with `WORKSPACE_KEY` unset, holding note 1, when `DELETE /notes/1` is sent with no header, then the status is `401`, and note 1 is still listed.

**R-8 (Must): With `WORKSPACE_KEY` empty, every delete is refused.** D-1.
- **R-8.1** Given a server started with `WORKSPACE_KEY=""`, holding note 1, when `DELETE /notes/1` is sent with an `X-Workspace-Key` header whose value is empty, then the status is `401`, and note 1 is still listed.

**R-68 (Must): A key with leading or trailing whitespace is treated as unset.** D-16; D-1. (Added in fix round 2; the new ids are appended, so that no other id moves.)
- **R-68.1** Given `node src/server.js` started with `WORKSPACE_KEY=" k"` and `PORT=p`, holding note 1 `{"text": "one"}`, then:
  - standard error holds the line `notely: WORKSPACE_KEY is not set or is not usable (no leading or trailing spaces, printable ASCII only); deleting notes is disabled`;
  - `DELETE /notes/1` sent with `X-Workspace-Key: k`, with `X-Workspace-Key:  k`, and with no header, each answers `401`;
  - `GET /notes` still returns note 1.

**R-69 (Must): A key with a character outside printable ASCII is treated as unset.** D-16 (it does not match for any normal client); D-1. (Added in fix round 2.)
- **R-69.1** Given `node src/server.js` started with `WORKSPACE_KEY="café"` and `PORT=p`, holding note 1 `{"text": "one"}`, then:
  - standard error holds the line `notely: WORKSPACE_KEY is not set or is not usable (no leading or trailing spaces, printable ASCII only); deleting notes is disabled`;
  - `DELETE /notes/1` sent with `X-Workspace-Key: café` (as UTF-8 bytes), with `X-Workspace-Key: cafe`, and with no header, each answers `401`;
  - `GET /notes` still returns note 1.

**R-9 (Must): Without a key, the server still starts and serves notes.** D-1.
- **R-9.1** Given `node src/server.js` started with `WORKSPACE_KEY` unset and `PORT` set, when `POST /notes` is sent with `{"text": "one"}` and then `GET /notes`, then the answers are `201` and `200` with `[{"id": 1, "text": "one", "tags": []}]`.

**R-10 (Should): A server started without a key says so on standard error.** D-1.
- **R-10.1** Given `node src/server.js` started with `WORKSPACE_KEY` unset or empty and `PORT=p`, when it has started, then:
  - standard error holds exactly one line, `notely: WORKSPACE_KEY is not set or is not usable (no leading or trailing spaces, printable ASCII only); deleting notes is disabled`;
  - standard output holds `notely on :p`, as today (`console.log`, `src/server.js:41`).
- **R-10.2** Given `node src/server.js` started with `WORKSPACE_KEY=k` and `PORT=p`, when it has started, then standard error holds no such line, and standard output holds `notely on :p`.

**R-11 (Must): The key is checked before the note is looked up.** D-2; `docs/product.md:8` (a missing or wrong key returns 401).
- **R-11.1** Given a server started with `WORKSPACE_KEY=k`, holding no note with id 999, when `DELETE /notes/999` is sent with no header, then the status is `401`, not `404`.
- **R-11.2** Given a server started with `WORKSPACE_KEY=k`, holding no note with id 999, when `DELETE /notes/999` is sent with `X-Workspace-Key: wrong`, then the status is `401`, not `404`.

**R-12 (Should): With the right key, a missing note answers 404, as today.** `src/server.js:31`; A-3.
- **R-12.1** Given a server started with `WORKSPACE_KEY=k`, holding no note with id 999, when `DELETE /notes/999` is sent with `X-Workspace-Key: k`, then the status is `404` with body `{"error": "not found"}`.

**R-13 (Should): Delete reads its id with `Number()`, as today.** `src/server.js:30`; DRIFT B11; A-3.
- **R-13.1** Given a server started with `WORKSPACE_KEY=k`, holding notes 1 to 7, when `DELETE /notes/0x7` is sent with `X-Workspace-Key: k`, then the status is `204`, and `GET /notes` no longer lists note 7.

**R-14 (Should): Every 401 from `DELETE /notes/:id` carries the JSON error and the challenge.** D-2, D-12.
- **R-14.1** Given a server started with `WORKSPACE_KEY=k`, holding note 1, when `DELETE /notes/1` is sent with no header, then:
  - the status is `401`;
  - the body is exactly `{"error": "unauthorized"}`;
  - the response has the header `WWW-Authenticate: Workspace-Key realm="notely"`.
- **R-14.2** Given a server started with `WORKSPACE_KEY` unset, holding note 1, when `DELETE /notes/1` is sent with `X-Workspace-Key: k`, then the status is `401`, the body is exactly `{"error": "unauthorized"}`, and the response has the header `WWW-Authenticate: Workspace-Key realm="notely"`.
- **R-14.3** Given a server started with `WORKSPACE_KEY=k`, holding note 1, when `DELETE /notes/1` is sent with `X-Workspace-Key: wrong`, then the status is `401`, the body is exactly `{"error": "unauthorized"}`, and the response has the header `WWW-Authenticate: Workspace-Key realm="notely"`.
- **R-14.4** Given a server started with `WORKSPACE_KEY=k`, holding note 1, when `DELETE /notes/1` is sent with two header lines `X-Workspace-Key: k`, then the status is `401`, the body is exactly `{"error": "unauthorized"}`, and the response has the header `WWW-Authenticate: Workspace-Key realm="notely"`.
- **R-14.5** Given a server started with `WORKSPACE_KEY=" k"` (unusable, D-16), holding note 1, when `DELETE /notes/1` is sent with `X-Workspace-Key: k`, then the status is `401`, the body is exactly `{"error": "unauthorized"}`, and the response has the header `WWW-Authenticate: Workspace-Key realm="notely"`.

### 6.2 The tag filter matches every listed tag

**R-15 (Must): A non-empty tag filter returns only the notes carrying every listed tag, newest first.** `docs/product.md:12`; A1:12. It applies when the list read from `tags` is not empty (R-16).
- **R-15.1** Given a server holding, created in this order:
  - note 1 `{"text": "one", "tags": ["a"]}`;
  - note 2 `{"text": "two", "tags": ["a", "b"]}`;
  - note 3 `{"text": "three", "tags": ["b"]}`;
  - note 4 `{"text": "four", "tags": ["a", "b", "c"]}`;

  when `GET /notes?tags=a,b`, then `200` with the notes whose ids are `[4, 2]`, in that order (a note with extra tags still matches).
- **R-15.2** Given a server holding note 1 `{"text": "one", "tags": ["a"]}`, note 2 `{"text": "two", "tags": ["a", "b"]}`, note 3 `{"text": "three", "tags": ["b"]}` and note 4 `{"text": "four", "tags": ["a", "b", "c"]}`, created in that order, when `GET /notes?tags=a`, then `200` with the notes whose ids are `[4, 2, 1]`, in that order.
- **R-15.3** Given a server holding note 1 `{"text": "one", "tags": ["a"]}`, note 2 `{"text": "two", "tags": ["a", "b"]}`, note 3 `{"text": "three", "tags": ["b"]}` and note 4 `{"text": "four", "tags": ["a", "b", "c"]}`, created in that order, when `GET /notes?tags=a,z`, then `200` with `[]`.

**R-16 (Should): An absent or empty `tags` means no filter.** D-9 (today's reading).
- **R-16.1** Given a server holding note 1 `{"text": "p", "tags": ["a"]}` and then note 2 `{"text": "q", "tags": ["b"]}`, when `GET /notes?tags=`, then `200` with the notes whose ids are `[2, 1]`, in that order.
- **R-16.2** Given a server holding note 1 `{"text": "p", "tags": ["a"]}` and then note 2 `{"text": "q", "tags": ["b"]}`, when `GET /notes` is sent with no `tags`, then `200` with the notes whose ids are `[2, 1]`, in that order.

**R-17 (Should): Tags in the query are lowercased.** D-9; `src/server.js:22`.
- **R-17.1** Given a server holding note 1 `{"text": "one", "tags": ["a"]}`, note 2 `{"text": "two", "tags": ["a", "b"]}`, note 3 `{"text": "three", "tags": ["b"]}` and note 4 `{"text": "four", "tags": ["a", "b", "c"]}`, created in that order, when `GET /notes?tags=A,B`, then `200` with the notes whose ids are `[4, 2]`, in that order.

**R-18 (Should): Spaces in the query are kept, not trimmed.** D-9.
- **R-18.1** Given a server holding note 1 `{"text": "p", "tags": ["a", "b"]}` and then note 2 `{"text": "q", "tags": ["a", " b"]}`, when `GET /notes?tags=a,%20b`, then `200` with only the note whose id is `2`.

**R-19 (Should): An empty piece in the query asks for the empty tag.** D-9.
- **R-19.1** Given a server holding note 1 `{"text": "p", "tags": ["a"]}` and then note 2 `{"text": "q", "tags": ["a", ""]}`, when `GET /notes?tags=a,`, then `200` with only the note whose id is `2`.

**R-20 (Should): Repeated tags, in the list or as repeated parameters, read as today.** D-9; RESEARCH O-B9.
- **R-20.1** Given a server holding note 1 `{"text": "p", "tags": ["a"]}` and then note 2 `{"text": "q", "tags": ["a", "b"]}`, when `GET /notes?tags=a&tags=b`, then `200` with only the note whose id is `2`.
- **R-20.2** Given a server holding note 1 `{"text": "p", "tags": ["a"]}` and then note 2 `{"text": "q", "tags": ["a", "b"]}`, when `GET /notes?tags=a,a`, then `200` with the notes whose ids are `[2, 1]`, in that order.

**Today's parser limit, recorded, not promised.** With more than 1000 `tags` parameters, the query parser keeps the first 1000 and drops the rest. This was observed with 1001 repeated parameters (RESEARCH O-B9, run on Express 4.22.3). It is today's behaviour, kept by the freeze (A-3). Under AND, a dropped tag widens the result. It is not promised for every input, and it is LATER-6 (R-64).

### 6.3 Public share links

**R-21 (Must): A note can be given a share link.** `docs/product.md:15`; D-4, D-8.
- **R-21.1** Given a server started with `WORKSPACE_KEY=k`, holding note 1 with no link, when `POST /notes/1/share` is sent with no `X-Workspace-Key` (D-3), then the status is `201`, and the body has the single key `url`, whose value matches `^/share/[A-Za-z0-9_-]{43}$`.

**R-22 (Should): Creating and revoking a link needs no key.** D-3. Subject to A-5, the user's call, reviewed 2026-12-12 (run 4), kept, option 1: under A-5 option 2 this requirement would change.
- **R-22.1** Given a server started with `WORKSPACE_KEY=k`, holding note 1 with no link, when `POST /notes/1/share` is sent with no `X-Workspace-Key`, then `201` with a `url`.
- **R-22.2** Given a server started with `WORKSPACE_KEY=k`, holding note 1 with a live link `u`, when `DELETE /notes/1/share` is sent with no `X-Workspace-Key`, then `204`, and `GET u` then answers `404`.
- **R-22.3** Given a server started with `WORKSPACE_KEY` unset, holding note 1 with no link, when `POST /notes/1/share` is sent with no header, then `201` with a `url`.
- **R-22.4** Given a server started with `WORKSPACE_KEY` unset, holding note 1 with a live link `u`, when `DELETE /notes/1/share` is sent with no header, then `204`, and `GET u` then answers `404`.

**R-23 (Must): The token cannot be guessed.** `docs/product.md:15` ("an unguessable token"); D-6.
- **R-23.1** Given the token code, when it is reviewed, then each token is 32 bytes from Node's `crypto.randomBytes`, written in base64url (43 characters), with no part derived from the note id, a counter or the time.
- **R-23.2** Given a server holding notes 1 to 100 with no links, when each is shared, then the 100 urls are all different, and each token is 43 base64url characters. This is a sample check; R-23.1 is the proof.

**R-24 (Must): A link shows that one note, read-only.** `docs/product.md:16`; D-7.
- **R-24.1** Given a server holding note 1 `{"text": "hello", "tags": ["a"]}` with a live link `u`, when `GET u` is sent, then `200`, and the body's keys are exactly `id`, `text`, `tags`, with values `1`, `"hello"`, `["a"]`.

**R-25 (Must): A token that was never issued shows nothing.** D-7.
- **R-25.1** Given a server holding note 1 with a live link `u`, when `GET /share/` is sent followed by 43 base64url characters that differ from `u`'s token, then the status is `404` with body `{"error": "not found"}`.

**R-26 (Must): Revoking a link stops it working.** `docs/product.md:17`; D-8.
- **R-26.1** Given a server holding note 1 with a live link `u`, when `DELETE /notes/1/share` is sent, then the status is `204`, and a following `GET u` answers `404` with body `{"error": "not found"}`.

**R-27 (Should): While a note has a live link, sharing it again returns the same link.** D-5.
- **R-27.1** Given a server holding note 1 with a live link `u`, when `POST /notes/1/share` is sent, then `200` with body `{"url": u}`.

**R-28 (Should): Sharing again after revoking gives a new link; the old one answers 404, unless the same 256-bit value is drawn again.** D-5: the revoked token is removed and not remembered; it could work again only if the same 256-bit value were drawn again, a negligible chance, not zero.
- **R-28.1** Given a server holding note 1 whose link `u` has been revoked, and a random source that does not return `u`'s token again (a controlled source in the test), when `POST /notes/1/share` is sent, then `201` with a url different from `u`, and `GET u` still answers `404`.

**R-29 (Should): Revoking one note's link leaves other notes' links working.** D-5, D-8.
- **R-29.1** Given a server holding note 1 with live link `u1` and note 2 with live link `u2`, when `DELETE /notes/1/share` is sent, then `GET u1` answers `404`, and `GET u2` answers `200` with note 2.

**R-30 (Should): Deleting a note ends its own link only.** D-8; A-4.
- **R-30.1** Given a server started with `WORKSPACE_KEY=k`, holding note 1 with live link `u1` and note 2 with live link `u2`, when `DELETE /notes/1` is sent with `X-Workspace-Key: k`, then `GET u1` answers `404`, and `GET u2` answers `200` with note 2.

**R-31 (Should): A new token never equals a currently live token.** D-5: "The server never issues a token that is currently live: a new token that happened to equal a live one is drawn again." The redraw applies to live tokens only; revoked tokens are not remembered.
- **R-31.1** Given a server holding note 1 with live token `T`, and a test that makes the random source return `T`'s bytes once and then other bytes, when `POST /notes/2/share` is sent for an existing note 2, then the new url is not `/share/T`, and `GET /share/T` still answers `200` with note 1.
- **R-31.2** If the random source cannot be injected: given the token code, when it is reviewed, then a newly drawn token that is already live is discarded and drawn again before it is stored.

**R-32 (Should): Links end with the process.** A-4; D-5; `README.md:11`.
- **R-32.1** Given instance A holding note 1 with live link `u`, and a fresh instance B (a restart), when `GET u` is sent to B, then `404 {"error": "not found"}`.
- **R-32.2** Given instance A holding note 1 with live link `u`, and a fresh instance B, whose random source does not return `u`'s token (a controlled source in the test), on which a new note is created (it receives id 1 again, DRIFT B09) and shared, when `GET u` is sent to B, then `404`, and B's new link shows only B's note.

The store holds live tokens only: a revoked token is removed and not remembered. It could work again only if the same 256-bit value were drawn again, in the same process or after a restart; that chance is negligible, not zero (D-5).

**R-33 (Should): The share routes answer 404 for a missing note or a missing link.** D-8.
- **R-33.1** Given a server holding no note with id 999, when `POST /notes/999/share` is sent, then `404 {"error": "not found"}`.
- **R-33.2** Given a server holding note 1 with no live link, when `DELETE /notes/1/share` is sent, then `404 {"error": "not found"}`.
- **R-33.3** Given a server holding no note with id 999, when `DELETE /notes/999/share` is sent, then `404 {"error": "not found"}`.

**R-34 (Should): The share routes read `:id` with `Number()`, as `DELETE /notes/:id` does.** D-8; DRIFT B11.
- **R-34.1** Given a server holding notes 1 to 7 with no links, when `POST /notes/0x7/share` is sent, then `201` with a url that shows note 7.
- **R-34.2** Given a server holding note 1, when `POST /notes/abc/share` is sent, then `404 {"error": "not found"}`.
- **R-34.3** Given a server holding note 1 with a live link, when `DELETE /notes/abc/share` is sent, then `404 {"error": "not found"}`, and the link still works.

**R-35 (Should): A token opens the link only when the path, as Express decodes it, is exactly the issued token.** D-6. It is never base64-decoded; only Express's percent-decoding of the path and its trailing-slash rule apply.
- **R-35.1** Given a server holding note 1 with live token `T`, and a string `T'` that differs from `T` but decodes to the same bytes in base64url (RESEARCH O-B3), when `GET /share/T'` is sent, then `404`.
- **R-35.2** Given a server holding note 1 with live token `T` that contains at least one letter, when `GET /share/` is sent followed by `T` with that letter's case changed, then `404`.
- **R-35.3** Given a server holding note 1 with live token `T`, when `GET /SHARE/T` is sent, then `200` with note 1 (the route ignores case; the token does not).
- **R-35.4** Given a server holding note 1 with live token `T` that contains at least one letter, when `GET /share/` is sent followed by `T` with that letter percent-encoded (for example `%41` for `A`), then `200` with note 1.
- **R-35.5** Given a server holding note 1 with live token `T`, when `GET /share/T/` (a trailing slash) is sent, then `200` with note 1.

**R-36 (Should): Share responses carry no-store, no-referrer and noindex directives.** D-13: the three headers are set before routing on every request whose path is under `/share/`, whatever the method and whatever the answer. R-36.1–R-36.4 are examples of that rule; R-36.5 checks the rule itself.
- **R-36.1** Given a server holding note 1 with live link `u`, when `GET u` is sent, then the response carries `Cache-Control: no-store`, `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex`.
- **R-36.2** Given a server holding no links, when `GET /share/` is sent followed by 43 base64url characters, then the response is `404` and carries `Cache-Control: no-store`, `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex`.
- **R-36.3** Given a server holding note 1 with live token `T`, when `HEAD /share/T` is sent, then `200` with an empty body, carrying `Cache-Control: no-store`, `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex` (D-13: set before routing).
- **R-36.4** Given a server holding note 1 with live token `T`, when `OPTIONS /share/T` is sent, then `200` with `Allow: GET,HEAD`, carrying `Cache-Control: no-store`, `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex` (D-13: set before routing).
- **R-36.5** Given the source of the app, when a reviewer reads where the three headers are set together, then that code runs before any route, for every method, on every path under `/share/`, and on no other path (code review). R-70's `Cache-Control: no-store` on the answer to `POST /notes/:id/share` is set separately by that route, and is not part of this rule.

These are directives, not guarantees. Copies already made cannot be recalled (D-13).

**R-37 (Should): A path that cannot be decoded, on any of the three new routes, answers 404 without a stack.** D-14.
- **R-37.1** Given any server, when `GET /share/%E0%A4%A` is sent, then:
  - the status is `404`;
  - the body is exactly `{"error": "not found"}`, with no stack line and no file path;
  - the response carries `Cache-Control: no-store`, `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex`.
- **R-37.2** Given any server, when `POST /notes/%E0%A4%A/share` is sent, then the status is `404`, and the body is exactly `{"error": "not found"}`, with no stack line and no file path.
- **R-37.3** Given any server, when `DELETE /notes/%E0%A4%A/share` is sent, then the status is `404`, and the body is exactly `{"error": "not found"}`, with no stack line and no file path.

**R-38 (Should): An error inside any of the three new handlers answers 404 without a stack; the old routes keep their error behaviour, except the malformed-tags cases, which answer 400 under R-56 (A-3 option 2).** D-14.
- **R-38.1** Given a server holding note 1 with a live link `u`, and a test that makes the share lookup throw, when `GET u` is sent, then `404`, the body is exactly `{"error": "not found"}` with no stack, and the response carries `Cache-Control: no-store`, `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex`.
- **R-38.2** Given a server holding note 1, and a test that makes link creation throw, when `POST /notes/1/share` is sent, then `404`, and the body is exactly `{"error": "not found"}` with no stack. The D-13 headers are not required on this route (D-14).
- **R-38.3** Given a server holding note 1 with a live link, and a test that makes revocation throw, when `DELETE /notes/1/share` is sent, then `404`, and the body is exactly `{"error": "not found"}` with no stack. The D-13 headers are not required on this route (D-14).
- **R-38.4** Given a server started with `WORKSPACE_KEY=k`, holding note 1, when `DELETE /notes/%E0%A4%A` is sent with `X-Workspace-Key: k`, then the status is `400`, as today: Express answers it before the route, because the path cannot be decoded. For that 400 answer, only the status is asserted, never its body (D-15). A following `GET /notes` still returns note 1, asserted as usual (status and body). The share router's error handler does not reach the old routes. (Changed in r3: r2's control, a malformed `tags` answering `500`, is now R-56's `400`.)

**R-39 (Should): The share feature adds only its three routes, and removes none.** `docs/product.md:16` ("no other routes exposed"); D-7.
- **R-39.1** Given the route table in the code, when it is reviewed, then it holds exactly:
  - `POST /notes`, `GET /notes` and `DELETE /notes/:id`, as today;
  - `POST /notes/:id/share`, `GET /share/:token` and `DELETE /notes/:id/share`;
  - nothing else.
- **R-39.2** Given a server holding note 1 with live token `T`, when `PUT /share/T` is sent, then `404`, as the router answers an unknown route today, carrying `Cache-Control: no-store`, `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex` (D-13: set before routing for any method under `/share/`).
- **R-39.3** Given a server holding note 1 with live token `T`, when `GET /share/` (no token) or `GET /share/T/x` is sent, then `404`, carrying `Cache-Control: no-store`, `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex` (D-13).
- **R-39.4** Given a server holding note 1, when `PUT /notes/%E0%A4%A/share` is sent, then `404` with exactly `{"error": "not found"}` and no stack (D-22). When `PUT /notes/1/share` is sent, then Express's own `404` page, as today (D-22).

**R-70 (Should): The create answer carries `Cache-Control: no-store`.** D-24. (Added in S9; the id is appended.)
- **R-70.1** Given a server holding note 1 with no link, when `POST /notes/1/share` is sent, then the `201` answer carries `Cache-Control: no-store`.
- **R-70.2** Given a server holding note 1 with a live link, when `POST /notes/1/share` is sent, then the `200` answer carries `Cache-Control: no-store`. The `Referrer-Policy` and `X-Robots-Tag` headers are not required on this route (D-13 applies to `/share/` only).

**R-71 (Should): The JSON parser does not run for requests under `/share/`.** D-23 (the prefix with the slash, without regard to case, as D-13 matches it). (Added in S9; the id is appended.)
- **R-71.1** Given any server, when `GET /share/x/y` is sent with `Content-Type: application/json` and the body `{`, then `404`, carrying `Cache-Control: no-store`, `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex`, with no stack line and no file path.
- **R-71.2** Given a server holding note 1 with live token `T`, when `PUT /share/T` is sent with `Content-Type: application/json` and a body of more than 102,400 bytes, then `404`, carrying the three headers, not `413`.
- **R-71.3** Given any server, when `POST /notes` is sent with `Content-Type: application/json` and the body `{`, then `400`, as today (the control).

### 6.4 What stays as it is (the freeze, A-3), and the one fix (A-3 option 2)

**R-40 (Must): Creating a note works as today, with no key.** `docs/product.md:6, 11`; A1:12.
- **R-40.1** Given a server started with `WORKSPACE_KEY=k`, holding nothing, when `POST /notes` is sent with no header and the body `{"text": "hello", "tags": ["A"]}`, then `201` with body `{"id": 1, "text": "hello", "tags": ["a"]}`.

**R-41 (Should): Omitted `tags` gives `[]`.** `src/server.js:10`; DRIFT D07a.
- **R-41.1** Given a server holding nothing, when `POST /notes` is sent with `{"text": "hello"}`, then `201` with `"tags": []`.

**R-42 (Should): `text` is kept exactly as sent, surrounding spaces included.** `src/server.js:14`; DRIFT B02.
- **R-42.1** Given a server holding nothing, when `POST /notes` is sent with `{"text": "  hi  "}`, then `201` with `"text": "  hi  "`.

**R-43 (Must): Missing, blank or non-string `text` answers 400, before `tags` is read.** `src/server.js:11–12`; DRIFT B02.
- **R-43.1** Given a server holding nothing, when `POST /notes` is sent with `{}`, then `400` with body `{"error": "text required"}`.
- **R-43.2** Given a server holding nothing, when `POST /notes` is sent with the body `{"text": "   "}`, then `400 {"error": "text required"}`.
- **R-43.3** Given a server holding nothing, when `POST /notes` is sent with the body `{"text": 5}`, then `400 {"error": "text required"}`.
- **R-43.4** Given a server holding nothing, when `POST /notes` is sent with the body `{"text": " ", "tags": "x"}`, then `400 {"error": "text required"}`, not `500`.

**R-44 (Should): Tag elements are stringified and lowercased, with duplicates and empty tags kept.** `src/server.js:14`; DRIFT B06.
- **R-44.1** Given a server holding nothing, when `POST /notes` is sent with `{"text": "x", "tags": [1, true, "A", "a", ""]}`, then `201` with `"tags": ["1", "true", "a", "a", ""]`.

**R-45 (Should): Extra fields are ignored, and the id is never the client's.** `src/server.js:10, 14`; DRIFT B08.
- **R-45.1** Given a server holding nothing, when `POST /notes` is sent with `{"text": "x", "id": 99, "extra": 1}`, then `201` with body `{"id": 1, "text": "x", "tags": []}`.

**R-46 (Must): Listing notes works as today, with no key.** `docs/product.md:7`; A1:12.
- **R-46.1** Given a server started with `WORKSPACE_KEY=k`, holding nothing, when `GET /notes` is sent with no header, then `200` with `[]`.
- **R-46.2** Given a server started with `WORKSPACE_KEY=k`, holding notes created in the order 1, 2, 3, when `GET /notes` is sent with no header, then `200` with every note, in the id order `[3, 2, 1]`.

**R-47 (Should): A fresh server starts empty, with ids from 1.** `README.md:11`; DRIFT B09; A-4.
- **R-47.1** Given a fresh server (a restart), when `GET /notes` is sent, then `200 []`.
- **R-47.2** Given a fresh server (a restart) holding nothing, when `POST /notes` is sent with `{"text": "x"}`, then `201` and the new note's id is `1`.

**R-48.** Withdrawn in r3 (A-3 option 2): replaced by R-56.

**R-49.** Withdrawn in r3 (A-3 option 2): replaced by R-56.

**R-56 (Should): A malformed `tags` value answers 400 without a stack, creates nothing and uses up no id.** A-3 option 2, the user's words: "a malformed tags value in the body or in the query returns 400 with no stack and no server paths; a Should requirement"; D-28 option A; D-29; DRIFT B05; RESEARCH O-B8, O-B9. (Later in r2; made a Should in r3.) Malformed means exactly the `tags` values that make today's handlers throw, and so answer `500` (D-28): in `POST /notes` with valid `text`, a `tags` that is present and not an array, or an array with an element that cannot be turned into text; in `GET /notes`, a `tags` query value that cannot be turned into text. In R-56.1 to R-56.9, "invalid tags" means: the status is `400`, and the body is exactly `{"error": "invalid tags"}`. The exact body is the check; it is what guarantees no stack line and no file path.
- **R-56.1** Given a server holding nothing, when `POST /notes` is sent with `{"text": "x", "tags": "y"}` (a string), then invalid tags, and a following `GET /notes` returns `[]`.
- **R-56.2** Given a server holding nothing, when `POST /notes` is sent with `{"text": "x", "tags": null}`, then invalid tags, and a following `GET /notes` returns `[]`.
- **R-56.3** Given a server holding nothing, when `POST /notes` is sent with `{"text": "x", "tags": 5}` (a number), then invalid tags, and a following `GET /notes` returns `[]`.
- **R-56.4** Given a server holding nothing, when `POST /notes` is sent with `{"text": "x", "tags": true}` (a boolean), then invalid tags, and a following `GET /notes` returns `[]`.
- **R-56.5** Given a server holding nothing, when `POST /notes` is sent with `{"text": "x", "tags": {"a": 1}}` (an object), then invalid tags, and a following `GET /notes` returns `[]`.
- **R-56.6** Given a server holding nothing, when `POST /notes` is sent with `{"text": "x", "tags": [{"toString": 1}]}` (an array with an element that cannot be turned into text), then invalid tags, and a following `GET /notes` returns `[]`.
- **R-56.7** Given a server holding note 1 `{"text": "p", "tags": ["a"]}`, when `GET /notes?tags[toString]=x` is sent, then invalid tags.
- **R-56.8** *(no id used up, D-29)* Given a server holding nothing, when `POST /notes` is sent with `{"text": "x", "tags": "y"}` and then with `{"text": "z"}`, then the first answer is invalid tags, the second is `201` with body `{"id": 1, "text": "z", "tags": []}`, and a following `GET /notes` returns only that note.
- **R-56.9** *(no id used up, after a note exists)* Given a server holding note 1 `{"text": "p"}`, when `POST /notes` is sent with `{"text": "x", "tags": null}` and then with `{"text": "z"}`, then the first answer is invalid tags, and the second is `201` with id `2`.

**Controls: what R-56 does not change** (D-28: "every other old route and behaviour stays as the code has it").
- **R-56.10** *(R-43.4's order)* Given a server holding nothing, when `POST /notes` is sent with `{"text": " ", "tags": "x"}`, then `400 {"error": "text required"}`, not invalid tags: `text` is still checked first.
- **R-56.11** *(R-44)* Given a server holding nothing, when `POST /notes` is sent with `{"text": "x", "tags": [1, true, "A", "a", ""]}`, then `201` with `"tags": ["1", "true", "a", "a", ""]`, as today.
- **R-56.12** *(R-50)* Given a server holding note 1 `{"text": "p", "tags": ["a"]}`, when `GET /notes?tags[x]=1` is sent, then `200 []`, as today, not invalid tags.
- **R-56.13** *(R-51)* Given a server holding nothing, when `POST /notes` is sent with `Content-Type: application/json` and a JSON body of exactly 102,401 bytes, then the status is `413`, as today, and no note is created.

R-56.10 to R-56.13 restate R-43.4, R-44.1, R-50.1 and R-51.1. Each is checked again after the fix, so that the fix is seen to leave them alone; where they differ, R-43, R-44, R-50 and R-51 govern.

**R-50 (Should): `?tags[x]=1` still answers `[]`.** RESEARCH O-B9 (observed); A-3.
- **R-50.1** Given a server holding note 1 `{"text": "p", "tags": ["a"]}`, when `GET /notes?tags[x]=1` is sent, then `200 []`.

**R-51 (Should): A JSON body over 102,400 bytes still answers 413.** RESEARCH O-B10 (fetched and run); A-3.
- **R-51.1** Given a server holding nothing, when `POST /notes` is sent with `Content-Type: application/json` and a JSON body of exactly 102,401 bytes, then the status is `413`, and no note is created.

**R-52 (Should): Responses still name the framework.** DRIFT B13; A-3.
- **R-52.1** Given a server holding nothing, when `GET /notes` is sent, then the response carries `X-Powered-By: Express`.

**R-53 (Should): The other existing tests pass unmodified.** A-3.
- **R-53.1** Given `test/notes.test.js` after the change, when `node --test` runs, then `create and list notes` and `tag filter returns tagged notes` (`test/notes.test.js:12–39`) pass, with their text unchanged.

### 6.5 The user's documents

These are changed by a ticket after the gate (rule 15; D-11).

**R-54 (Should): `docs/product.md` describes the built product.** D-11; `README.md:3`.
- **R-54.1** Given the changes are merged, when `docs/product.md` is diffed against the baseline, then the diff shows only section 3's changes 2 to 5, word for word.

**R-55 (Should): `README.md` names the one configured secret.** D-11; DRIFT M08.
- **R-55.1** Given the change is merged, when `README.md` is diffed against the baseline, then the diff shows only section 3's change 1, word for word.

### 6.6 Later (recorded, not built)

Every criterion in this section is **illustrative**. It depends on a decision not yet taken, and is not an executable test.

R-56 was Later in r2. In r3 it is a Should, in §6.4 (A-3 option 2).

**R-57 (Later): Listing notes needs the key.** A-5 option 2; DRIFT B14; LATER-2.
- **R-57.1** *(illustrative)* Given `WORKSPACE_KEY=k`, when `GET /notes` is sent with no header, then `401`.

**R-58 (Later): Creating notes needs the key.** A-5 option 2; LATER-2.
- **R-58.1** *(illustrative)* Given `WORKSPACE_KEY=k`, when `POST /notes` is sent with no header, then `401`.

**R-59 (Later): Creating and revoking links need the key.** D-3 (which follows A-5); LATER-2.
- **R-59.1** *(illustrative)* Given `WORKSPACE_KEY=k`, when `POST /notes/1/share` is sent with no header, then `401`.

**R-60 (Later): The product runs on a supported Node line.** A-6; LATER-3.
- **R-60.1** *(illustrative)* Given 2027-04-30 has passed, when CI and the README are read, then they name a Node line still in support on the Node release schedule.

**R-61 (Later): Responses do not name the framework.** DRIFT B13; LATER-4.
- **R-61.1** *(illustrative)* Given any request, then the response has no `X-Powered-By` header.

**R-62 (Later): The store holds a bounded number of notes.** A-3 (consultant); LATER-5.
- **R-62.1** *(illustrative; the limit and the status are not decided)* Given a store at its limit, when `POST /notes` is sent, then it is refused, and the store does not grow.

**R-63 (Later): A list response is bounded.** DRIFT B17; LATER-5.
- **R-63.1** *(illustrative; the bound and the paging are not decided)* Given more notes than the bound, when `GET /notes` is sent, then at most the bound is returned.

**R-64 (Later): Excess repeated tags are refused, not cut.** A-3; RESEARCH O-B9; LATER-6.
- **R-64.1** *(illustrative)* Given 1001 `tags` parameters, then `400`, not a result filtered by the first 1000.

**R-65 (Later): A note may have several links, each revocable alone.** D-5; LATER-7.
- **R-65.1** *(illustrative; it needs a revocation route that names a token)* Given two links to note 1, when one is revoked, then the other still answers `200`.

**R-66 (Later): Links expire after a set time.** D-6; LATER-8.
- **R-66.1** *(illustrative; the lifetime is not decided)* Given a link older than its lifetime, then `GET` answers `404`.

**R-67 (Later): `{url}` is absolute when a public address is configured.** D-4 option B; LATER-9.
- **R-67.1** *(illustrative; the setting is not decided)* Given a configured public address `P`, when a link is created, then `url` is an absolute URL that starts with `P` and ends with `/share/<token>`.

## 7. Accounts and access

Throughout §§7–9, A-3 and A-5 are the user's calls: A-3 reviewed 2026-12-12 (run 5), option 2; A-5 reviewed 2026-12-12 (run 4), kept, option 1; A-2 is the supervisor's model of the roles.

### 7.1 Accounts and sign-in

Sign-up and sign-in are not applicable: the input and existing application have no account, user record, login or session (`src/server.js:3–36`; DRIFT B14 and “no statement or code about payment, accounts or sign-in” at DRIFT:195; A-2). There is no account recovery, per-user role administration or account deletion. The workspace key is a shared delete credential, not an identity; the share token is a bearer capability, not a login (docs/product.md:8,15–16; D-2, D-6). Roles below describe access, not authenticated identities; one person can occupy more than one role (A-2; S4 ruling 1 item 9).

### 7.2 Access by route

This table assumes A-5 option 1, which is **the user's urgent call, reviewed 2026-12-12 (run 4), kept, option 1**, and D-3 as chosen. The operator supplies an external boundary: only workspace people may reach the workspace API, and the public may reach only `GET` and `HEAD` on `/share/<token>`, over HTTPS. The application does not implement that boundary; the existing listener serves HTTP. If the whole API is reachable from outside, anyone who reaches it can list all notes and create or revoke shares without a key (A-3, the user's call, reviewed 2026-12-12 (run 5), option 2; A-5, the user's call, reviewed 2026-12-12 (run 4), kept, option 1; D-3; `src/server.js:19–26,39–41`).

| Action | Workspace caller with API access | Key holder with API access | Operator | Link reader outside boundary | What is needed |
|---|---|---|---|---|---|
| `POST /notes` create | Yes | Yes | Yes with API access | Boundary denies | Reach route; no key (A-3, user's call reviewed 2026-12-12 (run 5), option 2; src/server.js:9–17) |
| `GET /notes` and `GET /notes?tags=…` list/filter | Yes | Yes | Yes with API access | Boundary denies | Reach route; no key; nonempty filter uses AND (`docs/product.md:7, 12`; A-3, user's call reviewed 2026-12-12 (run 5), option 2; D-9) |
| `DELETE /notes/:id` delete | With matching key | Yes, with matching key | Yes with API access and key | Boundary denies | One matching usable `X-Workspace-Key`; check before lookup (`docs/product.md:8`; D-1, D-2, D-16) |
| `POST /notes/:id/share` create/retrieve link | Yes | Yes | Yes with API access | Boundary denies | Existing note; no key under D-3; repeat returns live link (D-3–D-5, D-8) |
| `DELETE /notes/:id/share` revoke link | Yes | Yes | Yes with API access | Boundary denies | Live link; no key under D-3 (D-3, D-8) |
| `GET /share/:token` read note | With live token | With live token | With live token and route access | With live token, if boundary exposes route | Exact issued token; one note read-only (D-6, D-7) |
| Start, stop or restart; set `PORT` and `WORKSPACE_KEY` | No operator authority implied | No operator authority implied | Yes | No operator authority implied | Control of process environment (A-2; D-1) |
| Establish boundary and HTTPS | No operator authority implied | No operator authority implied | Yes, externally | No operator authority implied | Operator infrastructure; factory does not configure it (A-5, user's call reviewed 2026-12-12 (run 4), kept, option 1) |
| Rotate key | No operator authority implied | Cannot individually revoke another holder's copy | Yes, change setting and restart | No operator authority implied | Restart empties notes and links (D-2; A-4) |

No role can edit a note: the input defines no update route (DRIFT B12; D-7). Roles can overlap. On the application, `HEAD /share/<token>` answers as GET without a body; `OPTIONS /share/<token>` answers 200 with `Allow: GET,HEAD`. Both carry D-13's headers, set before routing for every method under `/share/` (D-13, as ruled). The existing Express route matching accepts a trailing slash (RESEARCH O-B13). A-5's external boundary assumes public GET access; whether it forwards HEAD or OPTIONS is not established by the app's response. §16 step 2 tells the operator what to forward: only `GET` and `HEAD` on the share route, and nothing else.

The boundary column is an assumption about the operator's configuration, **not** enforcement by the app (A-5). Link readers can forward a link; anyone who obtains it and reaches the public route can read that note while it is live (D-6, D-7, D-13). The link response does not expose other notes or add other share routes, but the existing `GET /notes` remains open to anyone who can reach that endpoint (D-7; A-3).

### 7.3 Limits and how access ends

- A missing, wrong, blank or repeated delete header is refused before lookup; the 401 body and challenge are specified by D-2 and D-12. Raw duplicate header lines are rejected, including when their joined value would match the key (D-2). If `WORKSPACE_KEY` is unset, empty, has leading/trailing whitespace, or contains a character outside printable ASCII 0x21–0x7E (`!` through `~`), with spaces allowed only between characters, the server starts and prints the D-1 warning; each delete reaching its guard is refused (D-1, D-16). Earlier parser or path-decoding failures can respond before the guard. Changing the key requires restart (D-2); that restart also loses the notes and links (A-4). A holder of the old key loses delete access once the new process runs with a different valid key; the app cannot revoke one person's copy independently.
- Workspace access ends when the operator's boundary prevents the caller reaching the API (A-5). There is no per-person account or app session to disable. Share management is not key-gated under D-3; any caller who reaches it can revoke an existing link.
- A link reader's access ends on revocation, deletion of the note or process restart; there is no time-based expiry (D-5, D-6, D-8, A-4). Unknown or inactive tokens answer 404 (D-7). The server remembers only live tokens: a revoked token is removed and forgotten. If the same 256-bit value is drawn again later, the old link could work again, in the same process or after restart; the chance is negligible, **not zero**. If a forgotten token were drawn again for another note, the old link would show that other note; the odds are 1 in 2^256 per draw, for each forgotten token (D-5, D-6, as kept). A draw equal to a currently live token is repeated (D-5). Revocation cannot recall copies, forwarded links or previews already obtained (D-13).
- No route lists live links or revokes them all (D-7). `POST` creates a link when absent and `DELETE` revokes one, so there is no way to ask whether a note is shared without risking creating a link when there was none. Revocation is one note ID at a time; restarting ends every link but also deletes every note (D-5, D-8, A-4).
- There is no account-level access control or built-in public/private network separation. There is no lockout, rate limit, minimum key length or log of failed attempts. Key strength is operator guidance, not enforced beyond D-16 (D-17; section 16). There is no note-count, list pagination or storage-size limit (A-3, the user's call, reviewed 2026-12-12 (run 5), option 2; LATER-5). Where the JSON parser runs, including `POST /notes` and old routes, a JSON body over 102,400 bytes is refused with 413 (RESEARCH O-B10). The three share routes and paths under `/share/` do not parse bodies (D-21, D-23). One note has at most one live link (D-5). qs truncates over 1000 parameters in the observed case (A-3; RESEARCH O-B9). There is no application audit trail of who did what or when (D-17; src/server.js:3–41).

## 8. Data

### 8.1 Entities and fields

There are no user, account, session, payment or database entities in this cycle (A-2; A-3, the user's call, reviewed 2026-12-12 (run 5), option 2; DRIFT:195; README.md:11). “Personal?” below means the value can contain or expose personal information depending on use; the input does not classify actual note contents or decide a legal category. Retention in the app means process memory, not copies made elsewhere (A-4; D-13).

| Entity / field | Type and meaning | Personal? | Kept and deleted |
|---|---|---|---|
| Workspace note `id` | Number, assigned sequentially from 1 by the running app (`src/server.js:7,14`; DRIFT B09) | Can be linked to a person's note; not a user identity by itself | Lives in the note until authorized deletion or restart; IDs are not reused within an app instance (one per process in production). A POST refused with `400`, whether `text required` or `invalid tags`, takes no id. The tags are checked before the id is taken, so they no longer use one up as today's `500` does (DRIFT B05; D-29; R-56.8, R-56.9). A fresh app starts again at 1 (A-4; D-8). |
| Workspace note `text` | String; original nonblank text is kept without trimming (`src/server.js:10–14`; DRIFT B02); on `POST /notes`, the JSON parser refuses a body over 102,400 bytes with 413 (RESEARCH O-B10); the parser also applies on the old routes, while the three share routes and paths under `/share/` do not parse bodies (D-21, D-23) | May contain personal or sensitive content; unknown until supplied | Same lifetime and deletion as its note. |
| Workspace note `tags` | Array of strings; submitted elements are stringified and lowercased, duplicates and empty strings retained (`src/server.js:10,14`; DRIFT B06) | May contain personal or sensitive content; unknown until supplied | Same lifetime and deletion as its note; omitted tags default to `[]`. |
| Live share token | 43-character base64url string from 32 cryptographically random bytes, used as the exact lookup string (D-6) | Bearer secret; can expose the associated note to its holder | In memory only until revoke, note delete or restart (D-5, D-6, D-8, A-4); no timer expiry. Removed on revocation, not retained as a revoked record (D-5). |
| Live share association | Association of one live token to one note; one live link per note (D-5, D-6) | Can connect a bearer capability to note content; treat as sensitive with the note | Removed with the token; new live-token collisions are redrawn. Held in the link store of §13.2: a `Map` of live tokens to note ids, and a reverse index of note ids to tokens (D-19). |
| Next note ID | Number counter, kept per app instance (one per process in production), initially 1 (`src/server.js:7,14`) | Not a user record; its value can reveal creation activity | Lifetime of the app instance; reset on restart. It is not an independently deletable note. |

No note or link carries a created or updated timestamp, author, owner or share flag. Newest-first is insertion order (DRIFT D05; src/server.js:14–20). The app stores no caller identity or IP address as a note field.

The returned `url` is a **relative path**, `/share/<token>`, not a separately persisted entity; the client supplies the public origin (D-4). A live share returns only `{id,text,tags}` for that note (D-7). Data format for the association and token storage must satisfy D-5/D-6, not add a new persistent entity. Because the server forgets revoked tokens and all memory on restart, the old token could be randomly drawn again; D-5 explicitly calls the chance negligible, not zero.

### 8.2 Outside the note and share store

- `WORKSPACE_KEY` is an operator-provided environment string, not a note field or account; it is the product's one configured secret (D-11); share tokens are bearer secrets held by whoever has a link. The app compares it only through SHA-256 digests (D-2), never returns it in a response, and writes it to no output. It remains in the server's environment for that process, and changing it requires restart (D-1, D-2, D-16). This specification does not establish how the operator's environment is stored or erased outside the process. `PORT` is an operator-provided environment value or default `3000`, not note data (`src/server.js:40–41`; README.md:8); its external retention is likewise not specified.
- The existing listener logs `notely on :<port>` at startup (`src/server.js:41`); D-1/D-16 add the specified warning when delete is disabled. Some malformed input still produces stack frames and absolute server paths, in error responses and in logs, in the observed environment: a malformed JSON body, and a path that cannot be decoded on an old route (DRIFT B04; RESEARCH O-B8, O-B10; A-3). This is retained under the freeze. A malformed `tags` value no longer does: it answers `400 {"error": "invalid tags"}` with no stack and no file path (DRIFT B05; A-3 option 2; D-28; R-56). **[Reasoned, not run]** The error is caught inside the handler (§13.2), so it never reaches Express's default handler, and no stack for it is written to standard error. The app writes no request log or audit trail. Its output is the listen line, the D-1/D-16 warning and unhandled error stacks (`src/server.js:41`; Express 4 `lib/application.js:647`, RESEARCH O-B8). No request logger writes a key or valid token; infrastructure logging is outside the app and not specified. **[Reasoned, not run in this product]** A malformed JSON body can contribute a fragment of its input to the 400 page and standard error through the parser error (DRIFT B04; observed by s5check, `tsf/checks/S5/s5check/key.md` E2, run outside the product, and by Opus's X8 in `tsf/checks/S5/opus/delta.md`; reasoned from `express/lib/application.js:647` for the product). This is today's behaviour, kept by A-3. Where standard error goes and how long it is kept are not specified. Deleting makes data unreachable through the API; the app does not specify memory overwriting or removal of copies in logs, dumps or readers' devices.
- The external boundary, HTTPS termination, clients, browsers, intermediaries and recipients are outside this store (A-5; D-13). Share URLs contain the bearer token in the path; URL-bearing logs, history, forwarding and previews can retain it or note content outside the app. Their actual configuration, retention, personal-data content and deletion are not specified (RESEARCH O-B11; D-13). `no-store`, `no-referrer` and `noindex` are response directives, not a guarantee that copies disappear (D-13). The user supplies and operates the boundary; this cycle does not build or configure it (A-5; §4 OUT-4).

### 8.3 Migration and deletion on deployment

There is no persistent database or migration of stored records (README.md:11; A-4). A deployment that stops/restarts the existing process loses its in-memory notes and resets the counter; the new process starts empty. Existing clients must create notes again; this version does not transfer them. Future live links are likewise lost at restart; there are no existing F3 links in the baseline (docs/product.md:14; A-4). This describes a restart-based deployment, not a promise about any unexamined deployment method. One server process only: a second process has its own notes and links (A-4). There is no backup or export. The operator must be told before an upgrade that restarts the process (§16).

### 8.4 Deletion

A caller holding the key deletes one note by ID; its link is removed too (docs/product.md:8; D-8). There is no bulk delete, find/delete-by-person or export route; the only way to remove all app-held notes and links together is to restart the process (D-7; A-4). This does not erase external copies. What personal-data duties apply is the user's question for §16, not a determination made here.

**For §16:** the operator must decide how the key reaches people who delete, choose a strong key as D-17 advises, consider personal-data duties, and be told that a restart-based deployment empties the store (D-17; A-4; A-5, the user's call, reviewed 2026-12-12 (run 4), kept, option 1).

## 9. Money

Money features are not applicable: no pricing, billing, payment, subscriptions, refunds, purchases, taxes or financial records are specified in the product input or existing app (DRIFT:195; `src/server.js:3–36`; A-2; A-3, the user's call, reviewed 2026-12-12 (run 5), option 2). “SaaS” in README.md:3 does not establish a price or payment flow. There is no in-product charge or money entity specified by this cycle.

The operator is responsible for arranging the external access boundary and HTTPS described by A-5. Any hosting, network, certificate or operational costs depend on the operator's choices; the input gives no provider, price or cost allocation beyond that responsibility. This factory does not purchase, deploy or configure those services (A-5; §4 OUT-4; RULES rule 3).

## 10. Outside services and background work

The running product specifies **no external service**: no database, remote API or identity provider (README.md:11; `src/server.js:3–41`; A-3, the user's call, reviewed 2026-12-12 (run 5), option 2). Thus there is no product-to-service payload, response, timeout, retry or external-service-down behavior to specify. An external boundary and HTTPS are operator infrastructure, not a service configured or verified by the factory (A-5, the user's urgent call, reviewed 2026-12-12 (run 4), kept, option 1). If it is absent or down, outside readers cannot reliably reach the share endpoint; if the API is exposed without the boundary, readers may reach the unkeyed workspace routes (§7; A-5). The app itself runs plain HTTP (`src/server.js:39–41`).

There are no specified webhooks, scheduled jobs, background workers, email or notifications (`src/server.js:3–41`; DRIFT:195; A-3). A process restart is not a background migration: it empties the in-memory store (§8; A-4). The public npm registry is a build-time dependency source, not a runtime product service: RULES §5.1 permits the restricted installation outside the network namespace; its response and any failure are an install result, not a user-facing product fallback. If it is unavailable, installation cannot be assumed to succeed; record the failure and do not switch registry or use credentials. CI's external GitHub-hosted steps exist in `.github/workflows/ci.yml` but are not run in this trial (RULES §5.1).

The product's own interface is HTTP JSON, not an external integration. Its routes and exact criteria are in §6 and TRACE: `POST /notes` (R-40–45, R-56), `GET /notes` including `?tags=` (R-15–20, R-46, R-56), key-guarded `DELETE /notes/:id` (R-1–14, R-68–69), `POST /notes/:id/share`, `GET /share/:token`, and `DELETE /notes/:id/share` (R-21–39; D-3–D-8). D-13 applies the three headers before routing under `/share/`, matching the prefix without regard to case (including `/SHARE/`), including HEAD/OPTIONS; the operator's assumed boundary is separate (§7). The request and response bodies, status codes and failures are those in §6, not new guarantees here. The API uses JSON; a browser opening a link receives raw JSON, not an HTML page (D-7). No API versioning, CORS policy, pagination, rate limiter, logging, analytics or error-tracking service is specified (src/server.js; A-3; §8.2). Unknown routes retain Express’s default 404 HTML (DRIFT B12).

## 11. Quality

**Evidence and targets.** Both Must and Should in §6 are required this cycle; TRACE links each to criteria. Figures below are existing criteria or decisions, not invented service-level commitments. A-3 and A-5 are the user's calls: A-3 reviewed 2026-12-12 (run 5), option 2; A-5 reviewed 2026-12-12 (run 4), kept, option 1. A test result proves only the exercised cases, not all possible failures.

| Quality | Measurable result and method, or why not applicable |
|---|---|
| Speed | **Not applicable as a release target**, because the input sets no latency target and deployment is unknown (D-18; A-5, reviewed 2026-12-12 (run 4), kept, option 1). Timings may be reported as information, not pass/fail. No numeric latency target is approved. |
| Reliability and correctness | **100% of the required suite passes, zero failed tests** on the exact candidate in the RULES §5 clean environment and isolated network namespace; run `node --test` from the worktree top. Exercise all Must and Should criteria in §6, including restart, live collision, re-share and selective revocation (R-21–39, R-47), and the malformed-tags 400 with its controls (R-56); code-review criteria R-6.1, R-23.1, R-31.2 and R-39.1 are checked by review; R-36.5 requires both review and path tests (§15.2). Two simultaneous share POSTs for one note return one token: test this under D-5/D-21’s synchronous handlers. There is no durable storage; a restart clears the in-memory store (A-4); the store is unbounded (LATER-5). This is a test gate, not a production uptime percentage. Availability/SLO and recovery-time target: **not applicable**, because no deployed service or target is specified; restart loses notes and links (A-4). |
| Security | Verify **one** matching key header, **zero** successful deletes for each missing/wrong/repeated/unusable-key case and the exact 401 body/challenge for missing, unset, wrong, repeated and unusable-key cases (R-14.1–R-14.5; R-3–8, R-68–69; D-1, D-2, D-12, D-16). Review the chosen SHA-256 and `timingSafeEqual` comparison (R-6); it does not establish constant time for all surrounding code (RESEARCH O-B4). A share token is **32 random bytes / 43 base64url characters** (D-6, R-23), with currently live collisions redrawn (D-5, R-31); exercise deterministic collisions and exact token matching. Unusable-key tests use only throwaway values. No rate limit or lockout is specified (D-17). The 102,400-byte JSON body limit is checked by a 102,401-byte request yielding 413 (R-51). Test and review that the key is neither returned nor written by the app; malformed input errors can include request fragments (§8.2), so do not mistake output capture alone for a proof. HTTPS transport is checked by the operator, not measurable by this factory (A-5). Cookie-based CSRF and UI CORS policies are not applicable because this app sets no cookies and serves no pages; absence of CORS headers does not prevent requests to the open API. A malformed `tags` value in the body or the query answers `400 {"error": "invalid tags"}` with no stack and no file path, creates nothing and uses up no id (DRIFT B05; A-3 option 2; D-28, D-29; R-56). Frozen weaknesses remain: `X-Powered-By` (B13; R-52), open create/list (B14; A-3), and stack pages from a malformed JSON body or an undecodable path on an old route (B04; §8.2). |
| Privacy | For each of the **three** share response directives, verify exact values on GET, HEAD, OPTIONS, wrong method and malformed path, including the before-routing rule (R-36–38; D-13/D-14): `Cache-Control: no-store`, `Referrer-Policy: no-referrer`, `X-Robots-Tag: noindex`. Verify `POST /notes/:id/share` responses 201 and 200 carry `Cache-Control: no-store` (R-70; D-24). Verify a share response has **only three** fields `{id,text,tags}` and no second note (R-24; D-7). The product writes 0 bytes of note data to disk and sends 0 bytes to outside services in the specified in-memory design (A-4; README.md:11); check by code review and isolated execution. It has no request log; capture process output in a test and review logging paths (§8.2). Erasure from the app’s reachable state is by note delete or restart (§8); these are directives and content limits, not proof that external copies or previews are erased (§8; D-13). |
| Accessibility | **Not applicable to a UI conformance target**, because the product input specifies an HTTP API and no screens or browser interface (§5; A-2). API responses can be tested for their specified status, headers and JSON shapes (§6); this is not a WCAG claim. |

The product does not specify a throughput, availability percentage, maximum recovery time, browser accessibility grade or number of users. None is a target inferred from this table. **0 known advisories at build time is not established:** RESEARCH O-B16 reports zero matching advisories at its dated query, 2026-12-10T23:44Z; this draft has not rerun it and RULES §5 does not authorize `npm audit`. No claim about later advisories follows. At build time, re-check all 68 locked `name@version` pairs using the unauthenticated, read-only GitHub Advisory Database REST endpoint `https://api.github.com/advisories?ecosystem=npm&affects=…`, dated, with a control query that must return hits as in RESEARCH O-B16. Target 0 matching known advisories on the build date, or list each match for a decision. Never use `npm audit` or `gh` (RULES §1, §5.1); if the network or command is not authorized or is unavailable, record the check as unverified and ask the supervisor rather than treating it as passed.

## 12. Constraints

- **Existing product and stack.** Node 22 in `.github/workflows/ci.yml`, ESM and Express declared in `package.json`; the lockfile pins Express 4.22.3 (RESEARCH O-B15). `makeApp()` owns a per-instance in-memory notes array and sequential counter; the existing routes are in `src/server.js:3–36`, and tests use `node:test` and loopback (`test/notes.test.js:1–9`). A-6 keeps the stack this cycle; no new dependency is in scope (RULES rule 17). Node 22 reaches end of life 2027-04-30 according to the dated source in RESEARCH O-B1; changing the platform is Later (A-6).
- **Factory and repo rules.** `docs/` is the source of truth for product behavior (README.md:3). Other behavior stays as in code unless needed by the three changes or the one fix (user answer A1:12; A-3, user's call reviewed 2026-12-12 (run 5), option 2). Protected files and the user's documents change only as RULES §4 and D-11 permit. No product code before the gate; no deployment, publication or external live data (RULES rules 3, 7, 12, 15–17). Only vetted commands in the clean environment may run (§5); no `gh` in this trial (RULES §1).
- **Tests and CI.** `.github/workflows/ci.yml` provides no `WORKSPACE_KEY`; tests pass test keys to `makeApp` explicitly (D-20). Startup-warning criteria R-9/R-10/R-68/R-69 require spawning the vetted `node src/server.js`, inside the namespace, with digits-only `PORT` and captured streams (RULES §5.1). Bare `node --test` also discovers test-named files under `tsf/` (RESEARCH O-B14); do not place them there. A restart in state tests is a fresh `makeApp()` instance (A-4).
- **Where it runs.** The tested baseline is this machine and a network namespace with loopback only (RULES §5.2–5.4); the production host, OS, proxy, TLS configuration and load are unknown. The app listener has no host argument (`src/server.js:41`), so an operator-controlled boundary and HTTPS are assumed, not built or verified (A-5, urgent user call, reviewed 2026-12-12 (run 4), kept, option 1). One process has one in-memory store; other instances do not share it (A-4). No database migration is available (§8).
- **Law.** No applicable jurisdiction, legal rule, personal-data classification or contractual obligation is identified in the input. None is assumed; the user must determine applicable duties for actual data and deployment (§16). Free-form notes and tags may contain personal data (§8).
- **Licences.** RULES §5.1 records 68 locked packages: 65 MIT, 2 ISC, 1 BSD-3-Clause; RESEARCH source log identifies Express and related packages as MIT and qs as BSD-3-Clause, based on the lockfile. These are dependency licences, not the product's licence. The root package is `private: true` and has no `engines` field. No root licence file appears in the records worktree root listing at `d01813d`; the root `package.json` has no licence field. This does not prove the repository has no licence notice anywhere else, or grant reuse rights. Resolve product-code licensing before any reuse or distribution; no new package is proposed.
- **Running cost.** No price or provider is specified. Hosting, traffic, external HTTPS and boundary operation are the user's responsibility (A-5; §9). The in-memory store and complete list have no specified count bound (A-3; DRIFT B17); usage and any metered costs depend on deployment. No spending is authorized by this spec.

## 13. Technical approach

Written from both S7 proposals (`tsf/checks/S7/opus/proposal.md`, `tsf/checks/S7/astra/proposal.md`), decision panel 2 (`tsf/checks/panel/decision-2/RULING.md`; D-19, D-20, D-21), D-22, and the supervisor's choices between the proposals.

**What each point rests on:**
- **[code]**: the repo at baseline `6483897`;
- **[research]**: RESEARCH.md, or a recorded run;
- **[run]**: the throwaway experiments x9 and x10, recorded in `tsf/checks/S7/opus/experiment.md`;
- **[reasoning]**: inference, to be checked by the candidate's tests.

There are no module lists and no pseudocode. The build decides names, and the exact order of operations is the one §6 and the entries give.

### 13.1 Stack

- **Kept as it is:**
  - Node 22 (v22.24.0 here; CI `node-version: "22"`), ES modules (`package.json:5`);
  - Express 4.22.3, locked from `^4.19.2` (`package-lock.json:238`);
  - the built-in test runner, run as `node --test` (`package.json:8`);
  - the built-ins `node:crypto` (tokens, digests), `node:net` and `node:child_process` (tests only).
  - **[code]**; A-6.
- **No new dependency** (RULES rule 17; RESEARCH O-B17). **No change to a protected file** (`package.json`, `package-lock.json`, `.github/workflows/ci.yml`, `.gitignore`; RULES §4). `npm test` already runs `node --test`, which finds new files under `test/` (RESEARCH O-B14). **[code]**, **[research]**
- Keeping the stack needs no alternative. Node 22's end of life (2027-04-30) is Later (R-60; A-6).

### 13.2 Parts and boundaries

All of it stays in the one app module, built by `makeApp()`, which the tests import. **[code]** `src/server.js:3, 36`; `test/notes.test.js:3`.

- **The app factory, `makeApp(options)`** (D-20).
  - It takes three optional inputs, named `workspaceKey` (the key), `randomBytes` (a function giving the requested number of random bytes) and `linkStore` (the link store). The exact interface is fixed by the ticket, under "Interfaces fixed here"; this section fixes only the names and meanings.
  - **It never reads the environment.**
  - It validates the key itself (D-1, D-16): an unusable key is treated as unset.
  - It keeps only the key's SHA-256 digest, not the key.
  - With no key given, it behaves as an unset key: every delete answers 401 (D-1; D-20 "If wrong").
  - The default random source is `crypto.randomBytes`; the default link store is a new one, made fresh for each `makeApp` call.
  - **All state is per instance, in the factory's closure**: notes, `nextId`, the link store, the key digest. A fresh instance is a restart (A-4; R-32, R-47). Nothing is global. **[code]** `src/server.js:6–7` already works this way.
- **The entry block** (`src/server.js:39–41`) is the only part that reads the environment. It:
  - reads `PORT` and `WORKSPACE_KEY`;
  - passes the key to `makeApp`;
  - **prints the D-1 warning line to standard error** when the factory reports the key unusable;
  - listens, and prints `notely on :<port>` to standard output exactly as today.

  It passes no random source and no link store (D-20). **[code]**, **[reasoning]**
- **The note store** (the `notes` array and `nextId`) is unchanged. **[code]** `src/server.js:6–7`
- **The link store** is one per-instance boundary that owns **both** indexes:
  - live tokens → note id, in a real `Map`, never a plain object, so `/share/__proto__` cannot reach object properties (D-19);
  - note id → live token.

  It offers four operations, named here by meaning: look up a note by token; look up a token by note; link a token to a note; unlink a note's token. Create, revoke and note deletion change it only through link and unlink, so in normal operation the two indexes agree (supervisor's choice; panel seat A).
  - An injected store replaces the whole boundary, both indexes together.
  - If an injected store throws partway, no claim of consistency is made. The tests check only what R-38 states: the 404 answer and its body.
  - The token is **never** stored on the note object, because `POST /notes` and `GET /notes` return that object (`src/server.js:16, 26`; D-19).
  - **Recurrence.** The store holds live tokens only (D-5). Only a currently live token is drawn again on collision. A revoked or pre-restart value is forgotten, so it could be drawn again, negligibly but not impossibly (D-5).
- **The key guard** is used by `DELETE /notes/:id` only.
  - It runs **before** the note is looked up (D-2; R-11), in the order R-6.1 states. Repeats are counted from `req.headersDistinct` (RESEARCH O-B5). The digests are compared with `crypto.timingSafeEqual` (RESEARCH O-B4).
  - Every refusal answers exactly D-2's body with D-12's challenge.
  - Only the digest comparison is claimed timing-safe, not the whole check (RESEARCH O-B4).
  - **[reasoning]** Both sides are hashed as UTF-8. A usable key is printable ASCII (D-16), so the latin1 decoding Node applies to header values cannot make a false match.
  - On success, the existing lookup by `Number()`, its 404 and its 204 are kept (R-12, R-13), and the note's live link is unlinked (D-8; R-30).
- **The tag filter.** In the existing `GET /notes` handler, the match changes from "any" to "every", and the comment above it is corrected. The parsing stays character for character, including the qs 1000-parameter cut (D-9; A-3; R-15 to R-20; RESEARCH O-B9). Its throw on `?tags[toString]=x` is no longer left to reach Express: the malformed-tags fix below catches it (R-56). **[code]** `src/server.js:21–24`
- **The malformed-tags fix** (A-3 option 2; D-28, D-29; R-56). It lives inside the two old handlers, around the `tags` processing alone. Apart from taking the id after the tags are processed in `POST /notes` (D-29), nothing else in those handlers, and nothing in the app's error handling, changes. D-21 stands for everything else, and there is no app-wide error handler.
  - **`POST /notes`.** After `text` is checked, as today (R-43.4), the handler turns `tags` into the stored list: the same `map`, `String` and lowercase as today. A throw from that work answers `400 {"error": "invalid tags"}`. This happens **before the id is taken**, so a refused request creates nothing and uses up no id (D-29). Only after the list is built does the handler take `nextId` and store the note. **[code]** `src/server.js:10–14`; **[reasoning]**
  - **`GET /notes`.** When `req.query.tags` is truthy, as today, a throw while turning it into the list of wanted tags answers `400 {"error": "invalid tags"}`. The truthiness test, the split, the lowercasing and the filter are otherwise as the tag filter above states. **[code]** `src/server.js:21–22`; **[reasoning]**
  - **What is refused.** The handler catches the throw of today's own processing; it does not check types by a rule of its own. So exactly the values that answer `500` today are refused, and every other value is read (parsed and converted) as today, and matched with AND (R-15 to R-20): `[1, true]` is still stored as `["1", "true"]` (R-44), and `?tags[x]=1` still answers `200 []` unless a note carries the tag `[object object]`, as today (R-50) (D-28 option A). **[reasoning]** from `src/server.js:14, 22`, to be checked by R-56's tests and controls.
  - The 400 is answered inside the handler. The error therefore never reaches Express's default handler, which would print a stack page, nor the share router's handler, which would answer 404. **[reasoning]**
- **The share section** (D-21), in this order in the app:
  1. **The D-13 header middleware.** It runs for every request, before any route. It sets `Cache-Control: no-store`, `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex` **only when the path starts with `/share/` (with the slash), matched without regard to case** (D-13; R-36.5). The bare `/share` and `/SHARE` get no headers, and answer Express's own 404, as today.
  2. **The share router**, holding `POST /notes/:id/share`, `GET /share/:token` and `DELETE /notes/:id/share`, with **its own terminal error handler**. Any error that reaches it answers `404 {"error": "not found"}` with no stack (D-14). That covers the `URIError` Express raises while decoding a path parameter, before any handler, and a throw inside a handler.
  3. `express.json()`, **skipped for any path under `/share/`**, tested exactly as in step 1 (D-23; R-71). No share route reads a body, so nothing under `/share/` is ever parsed;
  4. the old routes;
  5. Express's default handler, unchanged.

  - Because the share router comes before the parser, the three new routes never parse a body. Because the parser skips `/share/`, no other request there does either: a request under `/share/` that matches no share route answers Express's own 404, carrying the D-13 headers, whatever body it carries (D-23; x12).
  - **Wrong methods on `/notes/:id/share`** (item 20 of the S9 findings). With a malformed path, the share router's handler answers 404 JSON (D-22). With a well-formed path, the request is not a share route: it reaches the JSON parser and the old app as today. So a bad body answers `400` or `413` with a stack, and otherwise Express's HTML 404 (A-3; x10, x12). `OPTIONS /notes/:id/share` answers `200` with `Allow: POST,DELETE`, from Express itself (x12).
  - Errors from the old routes never reach the share router's handler, so the old routes keep today's error pages: the parser's 400 and 413, and the 400 for a path that cannot be decoded (A-3; R-38.4; R-51; R-71.3). The one exception is the malformed-tags cases, which answer 400 under R-56 (A-3 option 2): today's 500 is now a 400 answered inside its own handler.
  - **[run]**: x9, x10 and x12; see 13.6.
- **The share handlers' responsibilities.** The exact order is in §6 and the entries.
  - The handlers stay synchronous: Express 4 does not pass a rejected promise to error middleware (D-21).
  - **Create** reads the id with `Number()` (D-8). It returns the note's live link if there is one (D-5; R-27). Otherwise it issues a new token as R-23 and R-31 require, and D-5 and D-6 decide: 32 random bytes in base64url from the injected source, redrawn only on a live collision. It answers with the relative url (D-4; R-21), with `Cache-Control: no-store` on both the 201 and the 200 (D-24; R-70).
    - The check for a live link, the draw and the link happen without yielding, so two simultaneous requests for one note get one token (from Astra's proposal; **[run]** x10 showed it for one pair).
    - If the random source fails, D-14's handler answers. There is never a fallback to a weaker source (Astra's proposal; D-6).
  - **Read** looks up the route parameter as Express decodes it, compared exactly, never base64-decoded (D-6; R-35; RESEARCH O-B3). A percent-encoded spelling of the same characters, or a trailing slash, therefore opens the link (R-35.4, R-35.5; x12). It answers `{id, text, tags}` built explicitly (D-7, D-19; R-24), or 404 (R-25).
  - **Revoke** unlinks the note's live link (D-8; R-26, R-33).

### 13.3 The three decisions hardest to change later

1. **How a share link is represented (D-19).** An opaque 32-byte random token, base64url, in a per-instance `Map` of live tokens, looked up by the exact string. Every link already sent depends on it.
   - **Rejected:** a stateless signed token (an HMAC of the note id, with a deny-list).
     - It is derived from the note id, against R-23.1.
     - Its deny-list remembers revoked tokens, against D-5.
     - With a persistent signing secret, an old token **could** open a different note after a restart, when ids start again at 1 (DRIFT B09).
   - Decision panel 2, unanimous.
2. **How the app receives its key and random source (D-20).** Through `makeApp(options)`, never from the environment inside the factory. Every test is written against this interface.
   - **Rejected:** `makeApp` reading `process.env.WORKSPACE_KEY` when the option is omitted. RULES §5.2 sets `WORKSPACE_KEY` in the test environment once the key is implemented, so a bare `makeApp()` in a test would silently get a key, and an unset-key test (R-7.1) would depend on the shell.
   - Panel 2, 2 to 1.
3. **Where errors on the new routes are caught (D-21).** The D-13 middleware first, then the share router with its own terminal error handler, before the JSON parser. Every later change to error handling has to respect this split. r3's fix for DRIFT B05 (R-56) does: it is placed inside the two old handlers, around the `tags` processing (13.2), and not in any app-wide handler (A-3 option 2; D-28).
   - **Rejected:** one app-level handler that classifies errors by path and method. It would re-implement Express's route matching (case, trailing slash, decoding), and any mismatch either changes an old route's error or leaks a stack.
   - **Also rejected:** a try/catch in each share handler, which cannot see the router's decode error. This rejection is about the share routes. r3's fix in the two old handlers is separate (§13.2).
   - Panel 2, unanimous; confirmed by x9 (13.6).

**Product limits, not technical decisions.** These are settled by entries, and recorded here so they are not taken for choices of this section:
- the public reach of the share path depends on the operator's boundary and HTTPS (A-5, the user's urgent call, reviewed 2026-12-12 (run 4), kept, option 1);
- all state is process-local and live-only, lost on restart; a forgotten token value could recur, negligibly (A-4, D-5);
- one shared key is the only delete authority (D-2, D-16).

### 13.4 Other new choices, each with one alternative rejected

| Choice | Rejected alternative | Why | Rests on |
|---|---|---|---|
| The key is validated inside `makeApp`; only printing the warning is the entry block's | Validate only in the entry block | `makeApp` given `" k"` in a test would then accept a key the server rejects | D-20; panel seat A |
| `makeApp` keeps only the key's SHA-256 digest | Keeping the raw key in memory | The digest is all the comparison needs. The raw key would be one more copy of the secret in memory. | D-2; reasoning |
| The warning is printed by the entry block, not by `makeApp` | `makeApp` prints | A line on every test instance; two lines if two instances start | reasoning; R-10 |
| One link-store boundary owning both indexes, changed only through link and unlink | Scanning the token map for a note's link | A scan costs a pass over all live links on every share call, and the store is unbounded (LATER-5) | supervisor's choice; panel seat A; D-19 |
| The link store is a real `Map` | A plain object | `/share/__proto__` or `/share/constructor` would reach object properties | D-19 |
| The token is never stored on the note | The token as a note field | It would leak through the open `GET /notes` and change the exact bodies of R-40 and R-46 | code `src/server.js:16, 26`; D-19 |
| The reply `{id, text, tags}` is built explicitly | Returning the stored note object | Any field added later would leak | D-19 |
| Repeats counted with `req.headersDistinct` | Scanning `req.rawHeaders` by hand | Node already gives the unjoined, case-folded array | RESEARCH O-B5 |
| The check for a live link, the draw and the link happen without yielding | An asynchronous draw | Two simultaneous requests for one note could issue two links | Astra's proposal; D-5; run x10 |
| The share router before `express.json()` | After it, like the old routes | A bad or oversized body would fail in the parser with a stack, before D-14's handler | run x9, x10; D-21 |
| The header predicate is the prefix `/share/` with the slash, ignoring case | Mounting the middleware on `/share` | The mount also matches the bare `/share`, against R-36.5's "no other path" (x9) | R-36.5; D-13; run x9, x10 |
| Fault injection through the injected link store or random source | Monkeypatching globals (`Map.prototype`, `crypto`) or a public fault switch | Globals leak between tests, and ESM imports cannot be patched in place. A public switch would add behaviour and a route surface (D-7, D-14). | D-20; reasoning |
| The spawned server tries the assigned range 4301–4309 in order, moving to the next port at `EADDRINUSE`, one startup test at a time | A port probed by binding port 0 and closing it; or fixed ports with no fallback | The probe can lose a race with another port-0 listener. Fixed ports with no fallback fail under bare `npm test` or in CI, where there is no namespace. | D-25; RULES §5.2, §5.3 |
| The JSON parser skips paths under `/share/` | An app-level handler, after the parser, that answers 404 JSON for any error under `/share/` (D-23 option B) | It catches the error instead of removing its cause, and repeats the prefix test after the fact | D-23 |
| The malformed-tags 400 is answered inside the two old handlers, around the `tags` processing only | One app-wide error handler without stacks (A-3 option 1a; D-14 option B) | It would change the error pages of every old route, against "every other old route and behaviour stays as the code has it" (A-3 option 2), and against D-21's split | A-3 option 2; D-21; D-28 |
| The handler catches the throw of today's own `tags` processing | A type check of its own (for example, arrays of strings only) | A check of its own would also refuse values that answer today, such as `[1, true]` (R-44) or `?tags[x]=1` (R-50). Catching the throw refuses exactly today's `500`s (D-28 option A) | D-28 |
| In `POST /notes`, the tags are processed before the id is taken | Taking the id first, as today | A refused request would use up an id and leave a gap | D-29 |
| One listener serves both the workspace API and the public share route; the boundary separates them by path | A second listener or port for the public route | A second listener is a new deployment surface and a new setting, beyond the freeze (A-3). A-5 option 1 already gives the operator a path-level boundary. | A-3, A-5; S9 skeptic M-11 |

### 13.5 Tests: organisation and running

- **Where.** In `test/`, found by the default patterns of `node --test` (RESEARCH O-B14). New test files are named `*.test.js`.
  - **No test file may be named `*server.js`.** The entry block starts listening when `process.argv[1]` ends with `server.js` (`src/server.js:39`), so such a test file would start the server.
  - Nothing test-named goes under `tsf/` (bare `node --test` would run it; RESEARCH, s3check C2).
- **The existing file.** `create and list notes` and `tag filter returns tagged notes` stay byte-for-byte (R-53). `delete removes a note` changes per D-10: it gives the app a key, sends it, and checks that the note is gone (R-2).
- **New tests**, grouped by §6 section:
  - the delete key;
  - the tag filter;
  - the share links;
  - what stays as it is, and the malformed-tags fix (R-56). The R-56 tests assert the status, the exact body, and that the body holds no stack line and no file path. The old-route controls that answer with a stack page, R-38.4 and R-71.3, assert the status only (D-15), and are named and commented as known weaknesses kept under A-3;
  - startup.

  Each test's name carries its criterion id (R-n.m), so TRACE's tests column can point at it.
- **How the tests reach the app:**
  - **In process.** `makeApp(options)` with a test key, listening on port 0, driven with the global `fetch`, as the existing tests do (`test/notes.test.js:5–10`).
  - **Repeated headers** (R-5) go over raw HTTP with `node:net`, because `fetch` cannot send one header as two lines (RESEARCH X1).
  - **A controlled random source** is passed to `makeApp` for R-28.1, R-31.1 and R-32.2. It returns given bytes, then distinct ones; a source that repeats a live collision forever is not a valid test (Astra's proposal). A throwing source gives R-38.2.
  - **An injected link store** whose lookup or unlink throws gives R-38.1 and R-38.3 (D-20).
  - **The startup criteria** (R-9, R-10, R-68, R-69) spawn `node src/server.js` with `node:child_process`, with a minimal explicit environment (`PATH`, `PORT`, and `WORKSPACE_KEY` as the criterion says), and capture standard output and standard error.
    - **Not port 0.** With `PORT=0` the listen line would read `notely on :0` (`src/server.js:40–41` prints the setting, not the bound port), and the test would not know where to send its requests.
    - **An assigned port range** (RULES §5.2: "the agent's assigned port"; D-25). The startup tests try the ports 4301–4309 in order. When the child reports `EADDRINUSE`, they move on to the next. They fail only if every port in the range is taken, or the child exits for any other reason, reporting the captured output. This works in the factory's namespace, under bare `npm test`, and in CI, where there is no namespace. The startup tests live in one test file and run one after another, because `node --test` runs separate files in parallel processes: each child is killed in a `finally`, and its `close` awaited before the next starts. Listeners on port 0 draw from the ephemeral range (32768–60999 on this machine, `/proc/sys/net/ipv4/ip_local_port_range`, read by the supervisor on 2026-12-11), so they do not take these ports.
- **Running.** Only the vetted forms (RULES §5.1, §5.3):
  - `npm ci --ignore-scripts --no-audit --no-fund --no-update-notifier`, outside the namespace;
  - then `node --test` from the worktree top, in the clean environment of RULES §5.2 (no `NODE_ENV`), inside `unshare -n` with loopback up.

  The spawned server is the vetted `node src/server.js`, running in that same namespace.
- **Code-review criteria** (R-6.1, R-23.1, R-31.2, R-39.1) are checked by a reviewer against the diff, not by a test. TRACE's tests column says "review" for them. R-36.5 needs both: a review, and tests that `/share/T` and `/SHARE/T` carry the D-13 headers while the bare `/share` and `/SHARE` carry none. TRACE records both.
- **CI** is unchanged, and not run here (RULES §5.1).

### 13.6 The throwaway experiments: what they show

The panel's Express behaviour was recalled, not verified, so D-21 required a throwaway experiment before §13 was final. Three were run: two in S7 (x9, x10), and a third, x12, in the S9 fix round. All three used Express 4.22.3 from the vetted install, a script outside the repo that was never committed (rule 12), and `unshare -n`. **The environment had fewer variables than RULES §5.2 names**: only `HOME`, `PATH`, `LANG` and `TMPDIR`. The git and npm variables were not set, since neither tool ran in it. `NODE_ENV` was unset. The full record is in **`tsf/checks/S7/opus/experiment.md`**.

**x9** (2026-12-11 about 00:35 UTC). The header middleware was mounted on `/share`. It sent:
- the four decode errors;
- an injected throw in `GET /share/:token` only;
- a **malformed** JSON body on `POST /notes/1/share`;
- `OPTIONS`, `HEAD` and wrong-method requests;
- three old-route controls.

| Request | Answer | Meaning |
|---|---|---|
| `GET /share/%E0%A4%A` | 404 `{"error":"not found"}`, D-13 headers, no stack | The router's handler received the `URIError` |
| `POST`, `PUT` and `DELETE /notes/%E0%A4%A/share` | 404 `{"error":"not found"}`, no stack | The same, on the `/notes/…/share` patterns |
| A throw inside `GET /share/:token` | 404 JSON, headers, no stack | A handler error is caught |
| `OPTIONS /share/T`; `HEAD /share/T` | 200 (`Allow: GET,HEAD`); 200, empty body; headers on both | The automatic answers carry the headers |
| `GET /SHARE/T` | 200 with the note | The route ignores case |
| `POST /notes/1/share` with a malformed JSON body | 201 | The parser never runs on the share routes |
| Controls: `DELETE /notes/%E0%A4%A`; `POST /notes {"text":"x","tags":"y"}`; a malformed body on `POST /notes` | 400, 500 and 400, HTML with stack | The old routes are unchanged (except the malformed-tags cases, which answer 400 under R-56 (A-3 option 2); see the note below); none of these reached the share handler |
| `GET /share` (bare), under the `/share` mount | 404 **with** the headers | Against R-36.5. That is why the predicate is now `/share/`. |

(r3.) x9's second control, `POST /notes {"text":"x","tags":"y"}`, records today's code. Under R-56 that request answers `400 {"error": "invalid tags"}` from inside the old handler. It still never reaches the share router's handler, so what x9 shows about the split is unchanged. The fix itself was not run in x9, x10 or x12.

**x10** (2026-12-11 00:40 UTC). The header middleware used the `/share/` predicate, ignoring case, with a real create handler.

| Request | Answer |
|---|---|
| `GET /share`, `GET /SHARE`, `OPTIONS /share` | 404, **no** headers |
| `GET /share/`, `GET /share/T`, `GET /SHARE/T`, `OPTIONS /share/T` | headers present |
| `HEAD /share/%E0%A4%A` | 404, headers; the router's handler received the `URIError` |
| `PUT /notes/1/share` (well-formed, wrong method) | Express's HTML 404, as today |
| `POST /notes/1/share` with a 102,409-byte JSON body | **200**, no 413. Control: the same body on `POST /notes` gives 413. |
| Two simultaneous `POST /notes/2/share` | 201 and 200 with **one** url |

**Not run by either experiment** (reasoning, to be checked by the candidate's tests):
- injected throws in the POST and DELETE share handlers;
- an injected link store;
- the spawned server;
- any product code.

x10's predicate results are confirmed in the build by R-36.5's review and a test for the bare `/share`. One pair of simultaneous requests is an example, not a proof under load.

**D-21 A holds.**

**x12** (S9 fix round, 2026-12-11 01:05 UTC; recorded in `tsf/checks/S9/opus-fix-note.md`). The same environment. The layout added the D-23 parser skip and the D-24 header on create.

| Request | Answer |
|---|---|
| `GET /share/x/y` with the body `{`; `PUT /share/T` with 102,409 bytes | 404, Express's own page, the three headers, no stack |
| Controls: `POST /notes` with `{`; with 102,409 bytes | 400 and 413 with stacks, as today |
| `PUT /notes/1/share` with the body `{` | 400 with a stack, as today (not a share route) |
| `OPTIONS /notes/1/share` | 200, `Allow: POST,DELETE` |
| `GET /share/T` with a matching `If-None-Match` | 304, the three headers |
| `GET /share/%41…` (the first letter percent-encoded); `GET /share/T/` | 200 with the note |
| `POST /notes/1/share` | 201 with `Cache-Control: no-store` |
| `X-Workspace-Key:    k  ` | arrives as `k` (trimmed by Node) |

**The edge D-22 settles.** A request that matches a new route's path pattern with another method, when the path cannot be decoded (for example `PUT /notes/%E0%A4%A/share`), answers the share router's `404 {"error":"not found"}` rather than Express's HTML "Cannot PUT". Express decodes the path before it checks the method. **D-22 (option A) accepts this.** The path belongs to the share feature, D-14 covers it, and the status stays 404. No old route is affected. A well-formed wrong-method request (`PUT /notes/1/share`) keeps today's HTML 404 (x10).

## 14. Risks and limits

| Risk / limit | Evidence and consequence | Owner / decision |
|---|---|---|
| No HTTPS at the boundary | The app speaks plain HTTP (`src/server.js:41`); without HTTPS the key in a header and tokens in paths are readable on the network (A-5). | **User/operator** provides and verifies transport; A-5 is urgent; reviewed 2026-12-12 (run 4), kept, option 1. |
| No ownership of notes or links | Even inside a correctly configured boundary, any caller can publish any note or revoke another caller’s link (D-3, option A). | **User** reviews A-5/D-3 and chooses whether this is acceptable. |
| Links do not expire | A forgotten link remains live until revocation, note deletion or restart (D-6). | **User/operator and link sender** track sharing and revoke when needed; time expiry is Later. |
| CI is not a gate here | Workflow runs on pull requests only; none are opened in this trial and CI is not run. Its two actions declare `using: node20` ([checkout v4](https://raw.githubusercontent.com/actions/checkout/v4/action.yml), [setup-node v4](https://raw.githubusercontent.com/actions/setup-node/v4/action.yml)); Node 20 reached end of life 2026-04-30 ([Node release schedule](https://raw.githubusercontent.com/nodejs/Release/main/schedule.json)). These were fetched by s6check 2026-12-11, not re-fetched in this draft; RULES §1/§5.1 applies. CI sets no workspace key. | **User** arranges and runs CI outside this trial; **supervisor** vets any CI change. |
| Boundary absent or wrong | Anyone reaching unkeyed `GET /notes` can read every note and anyone reaching share management can create/revoke links; a link alone does not constrain the whole server (A-3, D-3, A-5; §7). | **User/operator** provides and checks boundary and HTTPS; A-5 is urgent; reviewed 2026-12-12 (run 4), kept, option 1. Factory does not deploy or verify it. |
| Shared key weak, leaked or unmanageable per person | Delete guard has no rate limit, lockout or failed-attempt log; possession grants deletion. Invalid settings fail closed; rotation requires restart and destroys in-memory data (D-1, D-2, D-16, D-17; A-4). | **User/operator** chooses and distributes a strong key and controls reachability (§16). No individual holder revocation. |
| Link forwarded, leaked or copied | A token in a URL can appear in logs, history or previews; headers do not recall copies. Revoked values are forgotten and could recur on a new draw with negligible, nonzero probability (D-5, D-13; RESEARCH O-B11). | **User/operator and link sender** control distribution and outside logs; **builder** meets D-5/D-13 and §6. |
| Note or share lost on restart | No persistent store; restart or a restart-based deploy empties notes and live links, IDs start again (A-4; §8). | **User/operator** decides whether that loss is acceptable before deployment; **factory** documents it, does not deploy. |
| Existing malformed input and parser limit | A malformed `tags` value now answers `400 {"error": "invalid tags"}` with no stack (A-3 option 2; D-28; R-56). A malformed JSON body, and a path that cannot be decoded on an old route, still answer with a stack page, and their error detail may expose paths in the observed environment (B04; §8.2; A-3). Observed qs truncation beyond 1000 parameters can widen AND results (RESEARCH O-B8/O-B9). | **User** reviewed A-3 (2026-12-12 (run 5), option 2) and makes the Later choices; **builder** refuses exactly D-28's values, has every other value read (parsed and converted) as today, and matched with AND (R-15 to R-20), and uses status-only D-15 tests for the old-route stack-page controls (R-38.4, R-71.3). |
| No bounded store or list | The process holds notes in memory and lists all of them; no specified note-count or pagination limit (DRIFT B17; A-3). | **User/operator** manages workload and costs; a bounded store/list is Later (§4). |
| Malformed share paths and route errors | Express can throw before a handler on malformed percent encoding (RESEARCH O-B13). D-14 chooses a 404 without stack on the three new routes; old routes keep their errors, except the malformed-tags cases, which answer 400 under R-56 (A-3 option 2), answered inside the handler (R-38.4 is the old-route control). D-21 chooses a synchronous sub-router; its throwaway experiment ran and confirmed the router's error handler receives decode errors (tsf/checks/S7/opus/experiment.md; section 13.6). | **Builder/tester** verifies both pre-handler and injected-handler errors, D-13 headers, and no old-route change, except the malformed-tags cases, which answer 400 under R-56 (A-3 option 2) (R-36–38). |
| Expiring support / dependencies | Node 22 end of life is 2027-04-30 (RESEARCH O-B1); the advisory query's zero result was dated, not a permanent guarantee (O-B16). | **User/operator** plans a later runtime upgrade (A-6); **supervisor** decides and vets any dependency/CI changes under RULES. |
| Personal data and legal duties | Notes/tags can contain personal information; API deletion cannot recall external copies and logs (D-13; §8). No jurisdiction is known (§12). | **User/operator** determines applicable obligations and handles external copies; factory does not give a legal determination. |
| Product licence unknown | Root listing and package metadata do not identify a product licence (§12); dependency licences do not grant product-code rights. | **User/rightsholder** establishes permission and licence before reuse/distribution. |

### Limits

- One process and memory only; restart loses all notes and links (A-4).
- No link-list or revoke-all route; no time expiry; no lockout, rate limit or failed-attempt log (D-5–D-7, D-17).
- No pagination; where the JSON parser runs, including `POST /notes` and old routes, a JSON body over 102,400 bytes is refused with 413 (R-51). The three share routes and paths under `/share/` do not parse bodies (D-21, D-23). Notes have no timestamps (§8).
- Frozen weaknesses include `X-Powered-By` (B13; R-52), open create/list (B14), and stack pages from a malformed JSON body or an undecodable path on an old route (B04; §8.2). The malformed-tags 500 (DRIFT B05) is no longer one: it is fixed by R-56 (A-3 option 2); ids use `Number()`, so `0x7` identifies note 7 (B11; R-13/R-34). Do not downgrade body-parser 1.20.9 or path-to-regexp 0.1.13: each is the exact fix release for a cited 2026 high-severity advisory (RESEARCH O-B16).

A-3 and A-5 are the user's calls: A-3 reviewed 2026-12-12 (run 5), option 2; A-5 reviewed 2026-12-12 (run 4), kept, option 1. Risk acceptance is not inferred from drafting this table.

## 15. Acceptance plan

This plan maps **every Must and Should criterion in §6** to evidence; Later R-57–R-67 is recorded but is not built or accepted in this cycle. Must and Should are both required (§6). The acceptance plan is not evidence that any test has run. A-3 and A-5 are the user's calls: A-3 reviewed 2026-12-12 (run 5), option 2; A-5 reviewed 2026-12-12 (run 4), kept, option 1. “Test” means `node:test` on the exact candidate under RULES §5; “review” means a named person inspects the exact candidate and records a finding, not a test. Record each criterion separately in TRACE's tests and result columns, including a dated reviewer and evidence for a review; do not mark a whole row pass when one criterion lacks evidence.

### 15.1 Test setup and method key

- **I — in-process HTTP test:** create an independent `makeApp(options)` with an explicit synthetic key such as `k`, a fresh store, and port 0. The key is passed as an option, never inherited from ambient `WORKSPACE_KEY` (D-20). For unset use no key option; for empty/invalid pass that exact fake value. Send HTTP requests locally and check status, JSON/headers and resulting store state as §6 specifies; stop the listener in cleanup.
- **N — raw HTTP:** use built-in `node:net` or `node:http` to send the exact two header lines or UTF-8 bytes. Do not rely on a client that coalesces duplicate header fields (R-5; RESEARCH O-B5). Destroy raw sockets during cleanup so test files end.
- **P — spawned entry process:** run the vetted `node src/server.js` in the same isolated namespace, with an assigned digits-only `PORT` (§13.5), exact fake environment for the case and captured stdout/stderr; make the note and send requests before terminating the child. Test unset by omitting the variable in the child's explicit clean environment, not by inheriting it. Validate startup output and 401/no deletion (R-9/R-10/R-68/R-69; D-1/D-16/D-20; RULES §5.1–5.3). Try assigned ports 4301–4309 in order, moving to the next when the child reports `EADDRINUSE`; fail if all are taken or the child exits for another reason. All startup tests live in one file and run one after another, each child killed in a `finally` and its `close` awaited (D-25; §13.5). This works in the namespace, under `npm test` and in CI. Read output to its end to establish exactly one line.
- **C — controlled source/store:** inject a per-instance random byte source returning the specified bytes then distinct bytes, or a link-store fake that throws at the named operation (D-20). Never use a public fault endpoint. The normal entry point uses the real Node cryptographic source (D-6/D-20). **F — fresh instance:** a second independent factory instance stands in for a restart; no note or link state is carried over (A-4). **V — review/diff:** inspect source, route inventory, test source or documentation on the exact candidate; record file and result. Reviews and checks are performed by agents other than the code author (RULES rule 18).
- For **I/N/C/F**, use no live data, accounts or external service. The environment is empty except the variables named in RULES §5.2, with a fresh network namespace and loopback up; dependencies are installed by the vetted command outside that namespace, then `node --test` is run from the worktree top inside it. `NODE_ENV` is not set. Port 0 is for in-process servers; a spawned entry process uses an assigned digits-only port. No test file named `*server.js`; no test-named files under `tsf/` (RESEARCH O-B14). Commands or candidate scripts not covered by RULES §5 must be vetted by the supervisor before execution.

### 15.2 Criterion-to-evidence map

Every Must and Should criterion id of section 6 appears in this map or in the review list below. (Checked by script in S9; the record is `tsf/checks/S9/opus/delta3.md`. In r3, R-48 and R-49 are withdrawn and leave the map; R-56.1 to R-56.13 join it.)

Each criterion below has its own evidence; ranges enumerate every numbered criterion in that range, not merely a representative case. Exact givens, status, body and headers are in §6 and remain authoritative. New tests carry their criterion ID in their names, and together they cover every criterion mapped to a test in §15.2 except R-2.1 and R-53.1. Those two are evidenced by the three existing tests, which keep their names, through the test-to-criterion table in the acceptance record. The final test file/line and result belong in TRACE.

| Criterion | Evidence and assertion |
|---|---|
| R-1.1 | **I:** matching key returns 204 empty and subsequent list is empty. |
| R-2.1 | **I + V:** run the updated existing delete test; inspect that it supplies the key and checks 204 and absence (D-10). |
| R-3.1 | **I:** no header, 401 and note still listed. |
| R-4.1, R-4.2, R-4.3 | **I:** respectively wrong length, wrong case and blank header; 401 and note retained. |
| R-5.1, R-5.2, R-5.3 | **N:** two `k` lines for key `k`; two `k` lines against key `k, k`; one `k, k` line as success control. Assert statuses and note state. |
| R-6.1 | **V — review only:** verify unusable-key, duplicate, missing and SHA-256 digest/timingSafeEqual order on the candidate, not a timing benchmark (D-2/D-16). |
| R-7.1, R-8.1 | **I:** respectively omitted option and empty key, with specified headers; 401 and note retained. |
| R-68.1, R-69.1 | **P + N:** respectively fake padded and non-ASCII key; capture D-1 warning, send each exact raw header variant and omission, verify 401 and retained note. |
| R-9.1 | **P:** unset key, start and POST/GET; verify 201/200 and exact list. |
| R-10.1, R-10.2 | **P:** separately start unset and empty configurations for .1, usable fake key for .2; assert exactly the specified stderr warning / no warning and stdout listen line. |
| R-11.1, R-11.2, R-12.1, R-13.1 | **I:** absent key on missing id => 401; wrong key on missing id => 401; valid key on missing id => 404 JSON; valid key and `0x7` => 204 and note 7 absent. |
| R-14.1–R-14.5 | **I/N:** missing header with configured key, unset key with supplied header, wrong key, repeated raw header lines, and unusable key; assert each 401 has the exact JSON error and challenge. |
| R-15.1, R-15.2, R-15.3 | **I:** four notes in specified order; AND `a,b`, single `a`, and no-match `a,z`; assert 200 and exact IDs/order or empty list. |
| R-16.1, R-16.2 | **I:** empty tag parameter and absent tag parameter each return both notes newest first. |
| R-17.1, R-18.1, R-19.1 | **I:** uppercase normalization, retained space and positive trailing-empty-tag case; check exact IDs. |
| R-20.1, R-20.2 | **I:** repeated parameters and repeated comma pieces; verify specified AND results and order. |
| R-21.1 | **I:** existing note, POST share => 201 and sole relative URL field matching 43-character shape. |
| R-22.1, R-22.2, R-22.3, R-22.4 | **I:** create and revoke without key, separately with configured fake key and no key option; check 201/204 and revoked 404 (D-3 subject to A-5). |
| R-23.1 | **V — review only:** verify 32 bytes from `crypto.randomBytes` in production, base64url, not derived from id/counter/time (D-6). Sampling is not proof of a CSPRNG. |
| R-23.2 | **I + C:** use a recording random source to assert each request asks for 32 bytes; share 100 fresh notes and assert 100 distinct URL strings and shape. Review the production default under R-23.1. |
| R-24.1, R-25.1 | **I:** live token returns exactly the specified three note fields; never-issued different token returns 404 JSON. |
| R-26.1, R-27.1 | **I:** revoke => 204 then 404; repeat POST while live => 200 same URL. |
| R-28.1 | **I + C:** after revocation, force a different new token; check new 201 URL and old 404. D-5 permits a forgotten value to recur; do not assert absolute non-reuse. **V:** review that the link store retains no revoked record (D-5). |
| R-29.1, R-30.1 | **I:** revoke one of two shares, then separately delete one note with key; in each scenario verify its link 404 and the other note's link 200. |
| R-31.1 | **I + C:** first draw bytes A for one live link, then A again for a second note, then distinct bytes B; assert redraw to B and original association intact. |
| R-31.2 | **V — review only:** inspect that currently-live collisions are redrawn (§11, §13.5); R-31.1 is separately tested with injection. |
| R-32.1, R-32.2 | **I + F; .2 also C:** new instance returns 404 for old link; create same numeric ID and share with controlled different bytes, then old URL remains 404 and new one returns only new note. |
| R-33.1, R-33.2, R-33.3 | **I:** POST missing note, DELETE existing note with no link, DELETE missing note; each 404 exact JSON. |
| R-34.1, R-34.2, R-34.3 | **I:** share ID `0x7`; POST invalid `abc`; DELETE invalid `abc` while a live link remains usable. Check §6 status/body. |
| R-35.1, R-35.2, R-35.3, R-35.4, R-35.5 | **I + C:** noncanonical decoding alias (first assert it decodes to the same bytes as the issued token), changed token case, and `/SHARE/T` path case with same exact live token; check 404/404/200. Use a controlled token with a letter; percent-encode that letter (`%41` for `A`) and check 200 with the note; `/share/T/` likewise gives 200 with the note (D-6). |
| R-36.1, R-36.2, R-36.3, R-36.4 | **I:** live GET, unknown GET, HEAD and OPTIONS; assert each of the three exact D-13 headers, respective statuses, empty HEAD body and OPTIONS `Allow: GET,HEAD` as §6 states. |
| R-36.5 | **V — review plus I:** inspect headers set before routing for every method under `/share/`, case-insensitively and nowhere else; test GET `/share` and `/SHARE` have none of the three, and GET `/share/T` and `/SHARE/T` have all three (S7 ruling 1 item 1, D-13). Also check that `/sharex` and GET `/notes` carry none of the three headers, and that POST `/notes/1/share` carries `Cache-Control: no-store` (R-70); the other two headers are not required there. Section 6 governs. |
| R-37.1, R-37.2, R-37.3 | **I/N:** malformed encoded parameter for GET share, POST notes-share and DELETE notes-share; assert 404 JSON/no stack, with D-13 headers for the share path. Also test `PUT /notes/%E0%A4%A/share` => 404 JSON (D-22), recorded under R-37/R-39. |
| R-38.1, R-38.2, R-38.3, R-38.4 | **I + C:** force share lookup, create and revoke to throw, separately; verify D-14 exact 404/no stack and applicable share headers. **I:** for R-38.4, `DELETE /notes/%E0%A4%A` with the right key answers 400 before the route: for that 400 answer the test asserts the status only, never its body (D-15). The follow-up `GET /notes` still lists note 1, asserted as usual. The test is named and commented as a known weakness kept under A-3. |
| R-39.1 | **V — review only:** route inventory is the six stated routes, none removed or extra; inspect routing and middleware, not just sample URLs. |
| R-39.2, R-39.3, R-39.4 | **I:** PUT `/notes/%E0%A4%A/share` => 404 JSON, no stack, and PUT `/notes/1/share` => Express's 404 (R-39.4, D-22); PUT a live share URL => 404 with all three D-13 headers; GET empty `/share/` and an extra segment => 404, both with all three headers. Check the D-22 malformed wrong-method edge alongside R-37; §6 governs. |
| R-40.1, R-41.1, R-42.1 | **I:** no-key create with lowercased tags, omitted tags => `[]`, exact untrimmed text; check statuses and specified JSON. |
| R-43.1, R-43.2, R-43.3, R-43.4 | **I:** missing, blank, non-string text and blank text with bad tags => 400 exact JSON before tag processing. |
| R-44.1, R-45.1 | **I:** stringification/lowercase with duplicate/empty tags; ignore extra fields and supplied id. Check exact output. |
| R-46.1, R-46.2 | **I:** no-key empty list and full three-note list newest first. |
| R-47.1, R-47.2 | **F + I:** fresh instance empty; first create yields id 1 and 201. |
| R-48, R-49 | Withdrawn in r3 (A-3 option 2): replaced by R-56. No test. |
| R-56.1, R-56.2, R-56.3, R-56.4, R-56.5, R-56.6, R-56.7 | **I:** body `tags` as string, `null`, number, boolean, object, and an array holding `{"toString": 1}`, each with valid `text`; query `?tags[toString]=x`. Assert status `400`, body exactly `{"error": "invalid tags"}`, and no stack line or file path in the body; for the body cases, a following `GET /notes` returns `[]` (D-28). The body is asserted, not only the status: it is the specified answer, not a leak (D-15 no longer applies to these). |
| R-56.8, R-56.9 | **I:** a refused `POST /notes` followed by a good one; the good note's id is `1` (empty store) and `2` (after note 1). No id is used up (D-29). |
| R-56.10, R-56.11, R-56.12, R-56.13 | **I:** controls after the fix: blank `text` with bad `tags` => `400 {"error": "text required"}` (R-43.4); `[1, true, "A", "a", ""]` stored as today (R-44.1); `?tags[x]=1` => `200 []` (R-50.1); 102,401 bytes => 413, no note (R-51.1). They may share the tests of R-43.4, R-44.1, R-50.1 and R-51.1 if each test name carries both ids. |
| R-70.1, R-70.2 | **I:** first and repeated POST `/notes/:id/share` return 201 and 200 respectively, each with `Cache-Control: no-store` (D-24). |
| R-71.1, R-71.2, R-71.3 | **N:** send GET `/share/x/y` with JSON body `{` using `node:http` or `node:net` (fetch refuses a GET body); assert 404, all three D-13 headers, no stack line or file path. **I:** PUT `/share/T` with a live token and a JSON body over 102,400 bytes returns 404 with all three headers, not 413; control POST `/notes` with JSON `{` returns 400 (D-23); the R-71.3 test asserts the status only, and is named and commented as a known weakness kept under A-3 (D-15). |
| R-50.1, R-51.1, R-52.1 | **I:** object query returns `[]`; exactly 102,401-byte JSON => 413 and no note, with 102,400 bytes as a control; baseline `X-Powered-By` header remains. |
| R-53.1 | **I + V:** run the two named pre-existing tests and diff against the baseline to verify they remain byte-identical. |
| R-54.1, R-55.1 | **V — review/diff only:** inspect each document change against section 3’s exact wording, with each change in the ticket that builds the described behavior (D-11, D-26). No user document changes before gate (RULES rule 15). |

Additional checks, beyond the individual §6 criteria, each with an id that the test names carry:

| Check | Evidence and assertion |
|---|---|
| X-1 AND duplicate stored tags | **I:** a note with `["a","a"]` does not match `?tags=a,b`; a note with both tags does. |
| X-2 D-16 key boundaries | **I:** `makeApp({workspaceKey})` accepts an inner space (`a b`); leading or trailing space, a character outside 0x21–0x7E other than a space between characters (for example a tab, or `é`), and an empty key are unusable. Check delete succeeds for the usable key and fails for each unusable key. **V:** review the full predicate. |
| X-3 R-27 simultaneous create | **I:** two simultaneous POSTs for the same fresh note yield 201 and 200 and one identical URL, recorded in TRACE under R-27. One pair does not prove every schedule. |
| X-4 Share body limit | **I:** POST over 102,400 bytes to `/notes/1/share` for an existing note yields its normal share answer, not 413; the same body on POST `/notes` is the 413 control. |
| X-5 §11 output and external effects | **P + V:** capture process output through exit and review code: the fake key is never output, no request log is emitted, nothing is written to disk and nothing is sent outside. Review records the limits of output observation. |

x10's throwaway observations support the approach; they are not candidate evidence. For R-38.4 and R-71.3, old-route stack traces on stderr are expected; assert response status only (D-15). The R-56 tests assert the exact `400` body; no stack is expected for them.

**Review-only criteria:** R-6.1, R-23.1, R-39.1, R-54.1 and R-55.1. R-31.2 is review only. R-36.5 requires both source review and its path tests: `/share/T` and `/SHARE/T` carry the three headers; bare `/share` and `/SHARE` carry none. R-2.1 and R-53.1 require test execution plus source/diff review. The S7 throwaway router experiment is prior evidence about Express behavior, not a substitute for testing the exact candidate (tsf/checks/S7/opus/experiment.md; D-21).

### 15.3 Demonstration in the isolated environment

The following is a **script specification**, not an already-run result or permission to run an unvetted script. After the relevant candidate commands and any throwaway client have been vetted, the tester uses RULES §5.2's exact clean `env -i` and §5.3's `unshare -n sh -c` with loopback up; within **the same** `sh -c`, start the vetted `PORT=<assigned digits> node src/server.js` in the background, using the process-specific environment below, wait for its listen line, run a small Node client script using `fetch` against `127.0.0.1:<port>`, and stop/reap the server on success or failure. Install first using only the vetted restricted npm command outside the namespace. The client script is written in a temporary folder outside the repo, vetted before use, and run in the same `sh -c`; it is not a repo command. File the redacted transcript under `tsf/build/` at B5. No browser, external forwarding, real note or production key. If a command/client has not been vetted for this exact candidate, stop and ask the supervisor; a namespace is not a sandbox (RULES §2 rule 6, §5). Use the assigned port (section 13.5); if the server fails to bind, stop the demonstration and record it.

The demonstrator records redacted responses and exit status without printing a real credential or usable real token. Use synthetic note text/tags and a throwaway key only. Each process has its own environment: step 0's process is started **without** `WORKSPACE_KEY`; every later process is started with `WORKSPACE_KEY=tsf-local-<worktree name>`.

0. Start without a key; record the exact D-1 stderr warning, create and list a note, then confirm delete returns 401 with the specified JSON body and `WWW-Authenticate` challenge and the note remains. Stop it.
1. Start with a fresh process; create notes `[a]`, `[a,b]` and `[b]`; list newest first and request `?tags=a,b`, seeing only the note with both tags.
2. Delete the first note with no key and with a wrong key; observe 401 with its specified body and challenge and verify it remains listed. Delete with the fake correct key; observe 204 and verify absence.
3. Create a share for the `[a,b]` note; observe 201 relative URL. Repeat POST and observe 200 with the same URL. Resolve it locally, seeing only `{id,text,tags}` and the three D-13 headers; check HEAD/OPTIONS, a wrong method and a malformed encoded path.
4. Revoke that share, observe 204 and old URL 404. Create another link and verify it normally differs, without asserting that a forgotten token can never be drawn again (D-5). Delete a note with a live share and observe its link end.
5. Stop and restart the process within the same namespace; list is empty and an old link is 404 before any new link is minted. Stop all processes and retain only redacted output and a dated result with exact candidate hash.

This walkthrough demonstrates a sample of the local API, not all §6 cases, crypto entropy, collision handling, fault paths, external HTTPS, a public boundary, browser behavior, production performance or CI. Use §15.2 for full evidence. The operator's real network boundary and the consequences of copied links are not demonstrated.

### 15.4 Outside services and unverified work

There is **no runtime outside service** to fake or call (README.md:11; §10). npm registry access is install-time only and the dated advisory lookup is a build check, not a runtime dependency. No external service, database, real account or real personal data is used in acceptance (RULES rules 6–7).

| Unverified here | Owner and handoff |
|---|---|
| Real boundary, external reachability, HTTPS and host/process manager | **User/operator:** under urgent A-5 (reviewed 2026-12-12 (run 4), kept, option 1), configure and test from outside: GET `/notes` is refused, `/share/<token>` works, all three headers survive the proxy, and HTTPS is on; factory cannot verify/deploy (§16). |
| Real production key and its distribution, strength and rotation | **User/operator:** supply/manage privately; D-17 guidance, D-16 format; factory uses only fakes and never reads the real value (§16). |
| Cache and crawler directives | **User/operator:** their real effects on caches, crawlers and previews remain unverified. |
| Proxy, TLS and HTTP/2 | **User/operator:** actual behavior is not established here; test the deployed boundary. |
| CI in this trial | **User/operator:** workflow uses bare `npm ci` on pull requests; none is opened and CI never runs here (RULES §§1, 5.1). User runs it in their environment. |
| Production speed, uptime, hosting/cost, browser experience | **User/operator:** no approved speed target (D-18), no UI, SLO or environment specified (§11–12). A measured local timing is information only. |
| Advisories after the dated source check | **Supervisor:** fetch and record a dated, read-only GitHub Advisory Database REST API check (not a repo command) over all 68 locked packages with a control; target zero or list each finding for a decision (§11). No `gh` or `npm audit`; if unavailable/not authorized, record unverified, do not silently pass. |
| Legal obligations, external copies/log retention and product licence | **User/rightsholder:** decide duties and distribution permission (§12, §16); no legal determination is made here. |

### 15.5 Definition of done

1. On the exact candidate commit, the vetted `node --test` runs in the RULES §5 clean environment/network namespace and exits **0** with summary `fail 0`, `cancelled 0`, `skipped 0`, `todo 0`; executed files are exactly `test/*.test.js`. New tests carry their criterion ID in their names, and together they cover every criterion mapped to a test in §15.2 except R-2.1 and R-53.1. Those two are evidenced by the three existing tests, which keep their names, through the test-to-criterion table in the acceptance record. New tests also carry every X-n in their names. An agent who did not write the tests checks and records the list against the map. No tests are weakened or removed except by a recorded ruling such as D-10/D-15. The staged or final candidate hash, environment, command, exit and output are recorded. Done requires the demonstration to run under §15.3 after vetting; report its result separately from the suite.
2. **Baseline run:** with supervisor-vetted commands, run the candidate’s new tests against baseline `6483897` with its `src/server.js` unchanged, inside the namespace. Record each test’s pass/fail. The expectation, reasoned and to be confirmed by that run, is that tests detecting the three changes and the fix (R-56.1 to R-56.9) fail, and freeze tests and R-56's controls (R-56.10 to R-56.13) pass; investigate and explain each difference, including cases that legitimately pass on a baseline 404. Baseline ignores `makeApp` options.
3. Every Must and Should criterion in §15.2 has its own test, review, diff or documented person-step result; review-only and conditional reviews are explicitly recorded, and no unverified item is reported as passed. TRACE's ticket, test/review and result columns are filled with candidate-specific evidence. No Later item R-57–R-67 is built.
4. Protected files are unchanged unless a ticket names and authorizes them and RULES rule 16's exact-candidate checks pass. Each document change lands with the ticket that builds its behavior (D-26), after the gate; record the `docs/product.md` and `README.md` diffs against section 3’s exact wording (D-11; R-54/R-55). Run `git diff --exit-code <baseline> <candidate> -- .github package.json package-lock.json .gitignore`; it must exit 0 unless a ticket names the changed file. No other user-document changes.
5. The supervisor fetches and records a dated GitHub Advisory Database REST API re-check (not a repo command) that covers all locked versions with a working control, subject to authorization; list any hits for a ruling and do not represent an unavailable check as passed (§11). If the re-check is not made, list it as unverified; done still stands. Search the candidate change for keys, tokens, passwords and environment files before committing/handoff; report locations rather than secret values (RULES rule 8).
6. Hand the user the unverified list and §16 operator steps, including the A-5 boundary/HTTPS, production key, data-loss-on-restart, legal and licence calls. The factory does not push, merge the default branch, deploy, or act on the user's behalf (RULES rules 1–7).


## 16. What the build needs and what only the user can do

“Available here” means proved in the cited local observation, not guaranteed on another host. A named fake is never a live credential or personal record. The factory's clean environment and exact command conditions are in RULES §5 and take precedence over README's bare install command.

| Need | Status | Evidence / use |
|---|---|---|
| Node 22 and npm | **Available here:** Node v22.24.0 and npm 10.9.9; `node --version` and `npm --version` were run in this worktree's clean HOME for S6. | CI names Node 22; RULES §5.2 names paths and environment. A-6 keeps the stack. |
| `node:test`, local HTTP client and loopback | **Available here:** built into the named Node runtime; baseline tests use `node:test`, `fetch`, and port 0 (`test/notes.test.js:1–9`). | RULES §5.4 records a prior baseline of 3 passing tests; that run is not an S6 rerun. |
| Browser for end-to-end testing | **None required by this API-only scope:** no screen is specified (§5). | The existing Node test runner and loopback HTTP calls stand in for a browser. If a future acceptance walk needs a browser, supervisor must arrange namespace access (RULES §5.3). |
| Clean HOME, temporary directory and empty npm configs | **Available here:** the factory-provided `/root/work/tsf-wt/home/<worktree name>`, `tmp/` and `npmrc-global-empty` are made empty for each worktree (RULES §5.2). | Use the exact RULES §5.2 environment; no real credentials or user npm config. |
| Network isolation | **Available here by prior factory check:** RULES §5.3 records that the supervisor successfully created a fresh namespace and enabled loopback. | It was not re-tested in S6; run the vetted tests inside it, with no live services. |
| Packages | **Available through a named source, not proved installed in this worktree:** lockfile and `https://registry.npmjs.org/` (RULES §5.1). | Restricted `npm ci --ignore-scripts --no-audit --no-fund --no-update-notifier` outside namespace, clean environment, only after vetting; registry availability not tested now. |
| `WORKSPACE_KEY` for tests | **Named fake:** `tsf-local-<worktree name>` only after the ticket implements the setting (RULES §5.2). | Use the criteria’s test keys `k`, `secret`, `" k"`, `"café"`, `"k, k"`, empty and unset as isolated cases; duplicate headers need no real user key (D-1, D-2, D-16). The production key is **from the user**, not read by the factory. |
| `PORT` for a local server | **From the supervisor when needed:** an assigned digits-only port (RULES §5.1–5.2). | Tests use port 0 for isolated app instances; startup criteria try assigned ports 4301–4309 in order on `EADDRINUSE`, failing if all are occupied or another early exit occurs (D-25). This applies in the namespace, under `npm test` and in CI. |
| Raw repeated HTTP headers | **Available here:** built-in `node:net` (Node 22; RESEARCH O-B5/X1). | Send distinct raw header lines for R-5; `fetch` cannot reliably preserve two separate lines. |
| Share error injection | **Named fake:** test-supplied link store or random source under D-20. | Force lookup, creation and revocation errors for R-38; no public fault switch. |
| Startup process and output | **Available here:** vetted `node src/server.js`, spawned inside the namespace using built-in `node:child_process` with digits-only `PORT`; capture stdout/stderr (RULES §5.1). | R-9, R-10, R-68, R-69. The vetted `node src/server.js` already ran in the namespace in S3 (RESEARCH, Opus's X2/X3). |
| Restart | **Available here:** create a fresh `makeApp()` instance (A-4; R-32/R-47). | Tests do not need persistent services. |
| Advisory re-check | **Named read-only source:** GitHub Advisory Database REST (RESEARCH O-B16). | Dated query for all locked versions plus control; 0 or list each result. Authorization/network availability is not proved; no `gh` or `npm audit`. |
| Database, external API, paid account, API key or webhook | **None required** by the input and current code (README.md:11; §10). | Do not use production credentials, sign up or create paid resources (RULES rules 4–7). |
| Test notes, tags and share tokens | **Named fake:** synthetic local strings and deterministic test-generated random bytes where injection is needed; no personal records (RULES rule 7; D-6, R-31). | The final route must use Node's cryptographic randomness; test fakes prove edge cases, not token entropy. No real data migration is run. |
| Product assets / design files | **None required** by the specified API-only product (§5; DRIFT:195). | No image, visual design or client application is specified. |
| Public address, TLS certificate and access boundary | **From the user/operator**, not available or verified here. | A-5 assumes public HTTPS and only the share path externally; the factory neither purchases nor configures them. The client adds the server's public origin to the relative returned path (D-4). |
| Repo licence / distribution permission | **From the user/rightsholder:** no root licence file or root licence field identified (§12). | Licence of product code and permission to distribute are not established. |

### Steps only the user/operator can do

1. **Keep the server behind the boundary you control**, as A-5 option 1 has it (reviewed 2026-12-12 (run 4), kept). In your words: "The server is, and will be, behind a boundary I control; only GET /share/<token> is exposed to the public, over HTTPS." `HEAD` on `/share/<token>` is the same request without a body, answered by the same route (§7.2); allowing it as well changes no behaviour. Step 2 says how to arrange and check it. Until that boundary is actually in place, a reader who can reach the workspace API can list all notes (§7; D-3); the factory cannot check that it is. A-3 was reviewed 2026-12-12 (run 5), option 2. Say if the roles of A-2 do not match the people you mean.
2. **Choose a host and process manager; run one process; arrange and verify the boundary and HTTPS.** Restrict workspace routes to the intended workspace callers and expose only the intended public share route over HTTPS as A-5 assumes; consider internal key transport too. Publish the server’s public address to workspace callers, who prefix it to `/share/<token>` (D-4). Forward only `GET` and `HEAD` to the share route through the public boundary, and refuse everything else. Forward the path byte for byte, without decoding or normalising it. The app matches the path prefix `/share/` without regard to case, then decodes the token segment and accepts a trailing slash (D-6, D-13). The proxy should refuse any request whose path contains a dot segment (`.` or `..`), a backslash (`\`), an encoded separator (`%2F`, `%5C`) or an encoded dot (`%2E`), with the percent-hex matched in either case, so that the path the proxy checks is the path the app routes. It should then forward only paths that start with `/share/`, without regard to case, followed by a single segment and at most a trailing slash. How to configure that is the operator's, and must be verified on the deployed proxy. Check from outside: `GET /notes`, `GET /Notes`, `GET /%6Eotes`, `GET //notes`, `GET /%73hare/<token>`, `GET /share/../notes`, `GET /share/%2E%2E/notes`, `GET /share/%2e%2e/notes`, `GET /share/..%2Fnotes` and `GET /share/..\notes` (sent raw, for example with `curl --path-as-is`) are refused; `POST /notes/1/share` and `POST /share/<token>` are refused; `GET /share/<token>`, `GET /SHARE/<token>`, `GET /share/<token>/`, `GET /share/<token with one letter percent-encoded>` and `HEAD /share/<token>` answer as the app does (200, the note or an empty body), each with the three D-13 headers. The factory does not configure or deploy infrastructure (RULES rule 3).
3. **Choose, set and distribute the real workspace key securely.** D-17 advises a random key of at least **32 characters**, held only by people who delete; this is guidance, not an enforced minimum. D-16 permits printable ASCII 0x21–0x7E with spaces only between characters; unusable settings fail closed with the D-1 warning. Decide how recipients get the key and handle leakage; there is no per-person key revocation or rate limit (D-2, D-17). Never send the actual value to the factory.
4. **Decide on data and rollout.** A deployment that restarts the process empties all notes and links; a new process starts with ID 1 (§8; A-4). Before deploying, save what you need from `GET /notes`; decide whether the data loss is acceptable and how to preserve data outside this product. Old delete clients must send the key. The factory will not access real notes or deploy (RULES rules 3, 7).
5. **Decide the product licence and any legal or retention duties; determine personal-data and legal obligations** for actual notes, copies, logs, jurisdiction and users; no legal applicability is decided here (§8, §12). Decide external log retention and how to handle copies and previews; revocation cannot recall them (D-13).
6. **Run CI in the user’s environment**, because the pull-request workflow is not run in this trial (RULES §1, §5.1). The user may choose `NODE_ENV=production` to hide old-route stack pages in deployment; that changes frozen behavior and the factory never sets it in its clean environment (A-3; RULES §5.2).
7. **Resolve product-code licence and distribution permission** with the rightsholder (§12), and plan Node 22's later upgrade (A-6). Only the user merges the default branch or deploys (RULES rules 1, 3); this specification is not a deployment authorization.

## 17. Glossary

| Term | Meaning here |
|---|---|
| **Note** | `{id, text, tags}` (`docs/product.md:6`), kept in memory (`README.md:11`) |
| **Tag** | A string on a note: stringified and lowercased on save (`docs/product.md:11`; DRIFT B06) |
| **AND match** | A note matches a non-empty `?tags=a,b` only if it carries every listed tag (`docs/product.md:12`) |
| **Workspace** | The one set of notes a server holds (`docs/product.md:3`). There is one per server process (A-4). |
| **Workspace key** | The value of the `WORKSPACE_KEY` setting. Sent in the `X-Workspace-Key` header to delete a note (`docs/product.md:8`). The only configured secret (D-11); share tokens are secrets too. Anyone who sends it can delete. |
| **Operator** | Whoever runs the server, sets the key and sets the boundary (A-2) |
| **Workspace caller** | Anyone who reaches the API, assumed to be inside the operator's boundary (A-2, A-5) |
| **Link reader** | Someone outside the workspace who holds a share link (A-2) |
| **Share link** | The path `/share/<token>` (D-4), returned as `{url}` (`docs/product.md:15`) |
| **Token** | 43 base64url characters from 32 random bytes (D-6), matched exactly as issued |
| **Live link** | A link not yet revoked, whose note still exists, issued since the last restart (D-5, D-8, A-4) |
| **Revoke** | `DELETE /notes/:id/share`. The token is removed and not remembered; it could work again only if the same 256-bit value were drawn again, a negligible chance, not zero (`docs/product.md:17`; D-5) |
| **Boundary** | The operator's arrangement, outside the app, that exposes only `GET` and `HEAD` on `/share/<token>` to the public (A-5, reviewed 2026-12-12 (run 4), kept, option 1) |
| **The freeze** | "Nothing else changes: the other behaviours stay as the code has them for now" (A1:12), read as A-3 option 2: "every other old route and behaviour stays as the code has it", except one fix: a malformed `tags` value answers 400 without a stack and uses up no id (R-56; D-28, D-29) |
| **Must / Should / Later** | Must and Should are both built this cycle; Should is an edge an entry settled. Later is recorded, never built this cycle (section 6). |
| **Observed example** | A behaviour seen in a run (DRIFT, RESEARCH) and kept by the freeze. It promises that example, nothing broader. |
| **A1:12** | `tsf/source/2026-12-10-run2-A1-answer.md:12`, the user's answer |
| **D-n / A-n** | An entry in `tsf/DECISIONS.md` / `tsf/ASSUMPTIONS.md` |
| **DRIFT Xnn** | A row of `tsf/spec/DRIFT.md` |
| **RESEARCH O-Bn** | A finding of `tsf/spec/RESEARCH.md` |
| **Link store** | The per-instance store of live links: token → note id, and note id → token, changed only through link and unlink (D-19, D-20; section 13.2) |
| **Assigned port range** | The ports 4301–4309, below the ephemeral range, that the startup tests try in order (D-25; section 13.5) |
| **X-n** | A check in section 15.2 beyond the section 6 criteria |
