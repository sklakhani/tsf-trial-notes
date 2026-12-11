# notely — specification, cycle 1

Revision: draft (not yet frozen). Product baseline: `main` at `6483897296073e80c839399b5d5ac68f472f01cb`. Every requirement traces to the input or to a numbered entry in `tsf/spec/TRACE.md`.

## 1. Summary

**What this cycle is for.** This was the factory's assumption A-1 (`tsf/ASSUMPTIONS.md`), and the user has since chosen it:

> "options 1 and 3 together ... Make the code match docs/product.md: deleting a note needs the X-Workspace-Key header and returns 401 without it or with a wrong one; the tag filter matches notes that carry every listed tag. And build F3, the public share links. Nothing else changes: the other behaviours stay as the code has them for now, and the specification will decide the details I have not." (`tsf/source/2026-12-10-run2-A1-answer.md:12`, 2026-12-10, run 2)

notely is "A tiny notes SaaS" (`README.md:3`) that "stores short notes for one workspace" (`docs/product.md:3`). It is an HTTP JSON API, and its notes are kept in memory and lost on restart (`README.md:11`). `docs/` is its source of truth (`README.md:3`).

This version makes three changes and nothing else (A-3):

1. **Deleting a note needs the workspace key** (`docs/product.md:8`). The `X-Workspace-Key` header must match the server's `WORKSPACE_KEY`; otherwise the answer is 401, and nothing is deleted.
2. **The tag filter matches every listed tag** (`docs/product.md:12`), not any of them.
3. **Public share links** (`docs/product.md:14–17`). A note can be given a link with an unguessable token. The link shows that one note to anyone holding it, until the link is revoked.

It is for whoever keeps notes in the workspace, for the operator who runs the server and holds the key, and for people outside the workspace who are sent a link (A-2). It works when each of the three changes can be shown by a test that fails on today's code, and everything else behaves as before.

## 2. Users and roles

There are three kinds of caller (A-2, option 1, the user's call, not yet reviewed). There are no accounts: "no statement or code about payment, accounts or sign-in exists" (`tsf/spec/DRIFT.md:195`). A caller is known only by what it sends and where it calls from.

| Role | Who | What it may do | What it holds |
|---|---|---|---|
| **Workspace caller** | Anyone who can reach the API inside the boundary that the operator sets (A-5) | Create notes (`docs/product.md:6`); list and filter them (`docs/product.md:7, 12`); create and revoke share links (D-3). It cannot delete a note without the key (`docs/product.md:8`). | Nothing. These routes take no credential (DRIFT B14, kept by A-3). |
| **Operator** | Runs the server process, sets `WORKSPACE_KEY`, and decides who can reach which route (A-2, A-5) | Everything a workspace caller may do; delete notes, by sending the key (`docs/product.md:8`); rotate the key (D-2) | `WORKSPACE_KEY`, the only secret (D-11) |
| **Link reader** | A person outside the workspace who has been sent a share link (`docs/product.md:14`, "Public") | Read the one shared note: `GET /share/:token` (`docs/product.md:16`). Under A-5 it can reach no other route. | The link: `/share/<token>` (D-4), put after the server's public address by whoever sent it |

"Workspace caller" and "operator" may be the same person. The difference is only whether they hold the key.

**What the roles rest on.** Two decisions limit what each role can reach: the boundary of A-5 (the user's call, URGENT, not yet reviewed), and D-3. If the user chooses A-5 option 2 instead, creating and listing notes, and creating and revoking links, also need the key (D-3), and the workspace caller role collapses into the operator.

## 3. Baseline — drafted in S5–S8

## 4. Scope

### 4.1 In

| # | What | Reason |
|---|---|---|
| IN-1 | `DELETE /notes/:id` checks `X-Workspace-Key` against `WORKSPACE_KEY`: 401 and nothing deleted on a missing or wrong key | `docs/product.md:8`; the user's choice, A1:12 |
| IN-2 | The edges of that check: unset or empty key (D-1); exact constant-time comparison, key checked before lookup, the 401 body (D-2); the `WWW-Authenticate` challenge (D-12) | The input leaves them open; the user delegated them to the specification (A1:12) |
| IN-3 | `GET /notes?tags=a,b` returns only notes carrying every listed tag; the list of tags is read as today (D-9) | `docs/product.md:12`; A1:12 |
| IN-4 | `POST /notes/:id/share`, `GET /share/:token` and `DELETE /notes/:id/share` | `docs/product.md:15–17`; A1:12 ("build F3") |
| IN-5 | Their edges: who may call them (D-3), a path as the url (D-4), one live link per note (D-5), the token (D-6), the response (D-7), the status codes (D-8), the headers (D-13), errors on `/share/` (D-14), lifetime in memory (A-4) | The input leaves them open; A1:12 |
| IN-6 | The existing test `delete removes a note` changes to send the key; new tests for a missing and a wrong key | D-10 (ruling under rule 14) |
| IN-7 | `docs/product.md` and `README.md` are updated after the gate, as D-11 words it | D-11; `README.md:3` (docs are the source of truth); DRIFT M08 |

### 4.2 Out

| # | What | Reason |
|---|---|---|
| OUT-1 | Accounts, sign-up, sign-in, users | Not in the input (`tsf/spec/DRIFT.md:195`); A-2. It would be a new cycle (A-2 "If wrong"). |
| OUT-2 | A key on creating or listing notes, or on creating and revoking links | The freeze, "Nothing else changes" (A1:12; A-3 option 1); A-5 option 1; D-3 option A. It moves to the Later list if the user picks A-5 option 2. |
| OUT-3 | Any store that survives a restart (a database) | `README.md:11` "No database"; A-4 |
| OUT-4 | Configuring the network boundary (reverse proxy, firewall) | The factory deploys and configures nothing (RULES rule 3). It is a written step for the operator (A-5), given in section 16. |
| OUT-5 | Setting `NODE_ENV` or any deployment setting | RULES §5.2, rule 3; RESEARCH O-B8 |
| OUT-6 | A `robots.txt` | It would hide `noindex` from crawlers (D-13; RESEARCH O-B11) |
| OUT-7 | Trimming spaces or dropping empty pieces in `?tags=` | D-9 option B, not chosen: it would be a second change (A1:12) |
| OUT-8 | Any new dependency; Express 5; a different Node line this cycle | RULES rule 17; A-6; RESEARCH O-B15, O-B17 |
| OUT-9 | Fixing any other behaviour the audit found (DRIFT B01–B18), unless listed In | The freeze, A-3 option 1. The known weaknesses are listed under Later. |

### 4.3 Later

These are recorded so that they are not lost. None is built this cycle.

| # | What | Reason it is Later, not In |
|---|---|---|
| LATER-1 | A malformed `tags` (a string or `null` in the body; an object such as `?tags[toString]=x` in the query) answers 400 without a stack, instead of 500 with server paths | DRIFT B05; RESEARCH O-B8, O-B9. The freeze keeps it (A-3 option 1). A-3 recommends it as the first Later item. It is one ticket if the user picks A-3 option 2. |
| LATER-2 | The key on creating and listing notes (and so on links, D-3) | DRIFT B14; A-5 option 2, which is the user's call and urgent. "If wrong: … 2 is one more ticket" (A-5). |
| LATER-3 | Move to the next Node LTS before Node 22's end of life on 2027-04-30 | A-6; RESEARCH O-B1 |
| LATER-4 | Stop sending `X-Powered-By: Express` | DRIFT B13; the freeze (A-3) |
| LATER-5 | A limit on how many notes the store holds, and on how many `GET /notes` returns | Raised by the S2 consultant (A-3 "Consultant"); DRIFT B17; the freeze |
| LATER-6 | More than 1000 repeated `tags` parameters are refused, instead of silently cut to 1000 (under AND, the cut widens the result) | A-3; RESEARCH O-B9 |
| LATER-7 | Several live links per note, each revocable alone | D-5 options B and C, not chosen. The W3C capability-URL draft advises several (RESEARCH, "One versus many links"). |
| LATER-8 | Links that expire after a set time | D-6 chose no expiry. Suggested by the W3C draft (RESEARCH O-B11). |
| LATER-9 | An absolute `{url}` from a configured public address | D-4 option B, not chosen |

## 5. Flows

This product has no screens: it is an HTTP JSON API (`docs/product.md:6–17`). Each step therefore names the **route** called and the **response** seen.

### 5.1 Signing up and signing in

- **Signing up: not applicable**, because there are no accounts. Nothing in the input creates a user (`tsf/spec/DRIFT.md:195`; A-2; OUT-1).
- **Signing in: not applicable**, because there is no session. The only credential is the workspace key, sent with each delete request in the `X-Workspace-Key` header (`docs/product.md:8`). A link reader's only credential is the token in the link (`docs/product.md:15`).

### 5.2 Operator

1. **Start the server.** Run `npm start` (`README.md:8`), with `PORT` and `WORKSPACE_KEY` set in the environment.
   - Sees `notely on :<port>` (`src/server.js:41`).
   - *Fails:* `WORKSPACE_KEY` is unset or empty. The server still starts, prints `notely: WORKSPACE_KEY is not set; deleting notes is disabled` to standard error, and every delete then answers 401 (D-1; R-4, R-5).
2. **Set the boundary.** Make the API reachable only by the workspace's own people, and expose to the public only `GET /share/<token>` (A-5; section 16).
   - The factory does not build this (OUT-4).
   - *Fails:* if the boundary is missing, anyone holding a link can call `GET /notes` and read every note. The token then protects nothing (A-5, "Why it matters").
3. **Delete a note.** `DELETE /notes/:id` with `X-Workspace-Key: <key>`.
   - Sees `204`, empty body. The note is no longer in `GET /notes` (R-1).
   - The note's share link, if any, stops working (D-8; R-17).
   - *Fails:*
     - No header, a wrong key, or the header sent twice: `401`, body `{"error": "unauthorized"}`, header `WWW-Authenticate: Workspace-Key realm="notely"`. Nothing is deleted (R-2, R-3, R-7).
     - The key is not set on the server: `401` (R-4).
     - The right key but no such note: `404 {"error": "not found"}`, as today (`src/server.js:31`; R-6).
     - Without the right key, a missing note also answers `401`, never `404` (D-2; R-6).
4. **Rotate the key.** Change `WORKSPACE_KEY` and restart the server (D-2).
   - *Consequence:* a restart empties the store. Every note and every share link is lost (`README.md:11`; A-4). This is today's behaviour, and it is stated so the operator is not surprised.
5. **Lose access** (the key is forgotten or leaked). The same as step 4: set a new key and restart.
   - A leaked key lets its holder delete any note until the restart.
   - There is no other way back in: there is no account to recover (5.1).
6. **Revoke a link on someone's behalf.** As a workspace caller, 5.3 step 6.

### 5.3 Workspace caller

1. **Create a note.** `POST /notes` with `{"text": "...", "tags": [...]}`.
   - Sees `201` and `{id, text, tags}`, with tags lowercased (`docs/product.md:6, 11`; R-23).
   - *Fails:*
     - Missing or blank `text`: `400 {"error": "text required"}` (`src/server.js:11–12`; R-23).
     - `tags` that is not an array: `500` with a stack page. This is today's behaviour, kept by the freeze (DRIFT B05; A-3; LATER-1).
     - A body over 100kb: `413` (RESEARCH O-B10).
2. **List notes.** `GET /notes`.
   - Sees `200`, all notes newest first (`docs/product.md:7`; R-24).
   - Cannot fail except as in step 3.
3. **Filter by tags.** `GET /notes?tags=a,b`.
   - Sees `200`, only the notes carrying both `a` and `b` (`docs/product.md:12`; R-8).
   - The tag list is read as today (D-9; R-9):
     - `?tags=` means no filter;
     - `?tags=A` matches `a`;
     - `?tags=a,` also asks for the empty tag;
     - `?tags=a&tags=b` is read as `a,b` (RESEARCH O-B9).
   - *Fails:* a tag list given as an object, such as `?tags[toString]=x`, gives `500` with a stack. This is today's behaviour, kept by the freeze (A-3; LATER-1).
4. **Share a note.** `POST /notes/:id/share`.
   - Sees `201 {"url": "/share/<token>"}` (D-4, D-6, D-8; R-10).
   - If the note already has a live link: `200` with the same url (D-5; R-15).
   - *Fails:* no such note gives `404 {"error": "not found"}` (D-8; R-16).
5. **Send the link.** The caller puts the server's public address in front of the path (D-4) and sends it to the reader. This happens outside the API.
   - *Limit:* once sent, the link may be copied, forwarded or previewed by a chat bot. Revoking cannot recall those copies (D-13; RESEARCH, "Link expansion" and Discord #1663).
6. **Revoke a link.** `DELETE /notes/:id/share`.
   - Sees `204`. From then on, the old link answers `404` (`docs/product.md:17`; D-8; R-14).
   - *Fails:* no such note, or no live link, gives `404 {"error": "not found"}` (D-8; R-16).
7. **Share again after revoking.** As step 4. Sees `201` and a new url; the old one stays dead (D-5; R-15).
8. **Try to delete without the key.** `DELETE /notes/:id` gives `401`, and the note stays (R-2).
9. **Lose access.** A workspace caller holds nothing to lose. It loses access only if the operator's boundary shuts it out (A-5).

### 5.4 Link reader

1. **Open the link.** `GET /share/<token>`, through the public path the operator exposes (A-5).
   - Sees `200` and the note as `{id, text, tags}` and nothing else (`docs/product.md:16`; D-7; R-12).
   - Every answer on this route carries the headers `Cache-Control: no-store`, `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex` (D-13; R-19).
   - *Fails:*
     - The token was never issued, was revoked, or its note was deleted, or the server has restarted since: `404 {"error": "not found"}` with the same headers (D-7, D-8, A-4; R-13, R-14, R-17, R-21).
     - The path cannot be decoded (for example `%E0%A4%A`): `404 {"error": "not found"}`, with no stack (D-14; R-20).
     - The token's letters changed in case: `404`. A path written `/SHARE/<token>` still works (D-6; R-18).
2. **Lose access.** The link stops working when it is revoked (5.3 step 6), when its note is deleted (5.2 step 3), or when the server restarts (5.2 step 4). The reader sees `404` and cannot tell which. That is intended: one answer for every link that does not work (D-14).
3. **Try any other route.** Under A-5 the boundary stops it before the server. The share feature itself adds no route beyond the three in `docs/product.md:15–17` (D-7; R-22).

## 6. Requirements

**Priority.** **Must** is the smallest set that makes the three changes real and keeps what works today working. **Should** settles an edge the input leaves open. **Later** is recorded, not built.

**Acceptance criteria.** Each is written as given / when / then.

**The test setup.** "A server" means `makeApp()` (`src/server.js:3`), started with the environment named. "Key `k`" means `WORKSPACE_KEY=k`.

### 6.1 Deleting a note needs the workspace key (changes)

**R-1 (Must): Delete with the matching key removes the note.** `docs/product.md:8`; A1:12.
- **R-1.1** Given a server with key `k` and a note with id 1, when `DELETE /notes/1` is sent with `X-Workspace-Key: k`, then the response is `204` with an empty body, and `GET /notes` no longer lists id 1.
- **R-1.2** Given the test `delete removes a note` (`test/notes.test.js:41–50`), when the suite runs, then that test sends the key, expects `204`, and checks that the note is gone (D-10).

**R-2 (Must): Delete without the header is refused and deletes nothing.** `docs/product.md:8` ("a missing … key returns 401 and deletes nothing").
- **R-2.1** Given a server with key `k` and note 1, when `DELETE /notes/1` is sent with no `X-Workspace-Key` header, then the response is `401`, and `GET /notes` still lists note 1.

**R-3 (Must): Delete with a wrong key is refused and deletes nothing.** `docs/product.md:8` ("a … wrong key returns 401 and deletes nothing"); D-2.
- **R-3.1** Given key `k` and note 1, when the header is `X-Workspace-Key: wrong-key-of-other-length`, then `401` (not `500`), and note 1 is still listed.
- **R-3.2** Given key `k`, when the header is `X-Workspace-Key: K` (same length, other case), then `401`, and note 1 is still listed.
- **R-3.3** Given key `k`, when the header `X-Workspace-Key: k` is sent twice in one request, then `401`, and note 1 is still listed (D-2: Node joins the two as `k, k`; RESEARCH O-B5).
- **R-3.4** Given key `k`, when the header is sent with an empty value, then `401`, and note 1 is still listed.

**R-4 (Must): With no key set, every delete is refused, and the server still runs.** D-1.
- **R-4.1** Given a server with `WORKSPACE_KEY` unset and note 1, when `DELETE /notes/1` is sent with no header, then `401`, and note 1 is still listed.
- **R-4.2** Given `WORKSPACE_KEY` set to the empty string, when `DELETE /notes/1` is sent with `X-Workspace-Key` and an empty value, then `401`, and note 1 is still listed.
- **R-4.3** Given `WORKSPACE_KEY` unset, when the server starts, then it listens. `POST /notes` answers `201` and `GET /notes` answers `200`.

**R-5 (Should): A server started without a key says so.** D-1.
- **R-5.1** Given `WORKSPACE_KEY` unset or empty, when `node src/server.js` starts, then it writes exactly one line to standard error, `notely: WORKSPACE_KEY is not set; deleting notes is disabled`, besides `notely on :<port>` (D-1).
- **R-5.2** Given `WORKSPACE_KEY=k`, then no such line is written.

**R-6 (Must): The key is checked before the note is looked up.** D-2; `docs/product.md:8` (a missing or wrong key returns 401, whatever the id).
- **R-6.1** Given key `k` and no note with id 999, when `DELETE /notes/999` is sent with no header, then `401`, not `404`.
- **R-6.2** Given key `k` and no note 999, when it is sent with `X-Workspace-Key: k`, then `404` with `{"error": "not found"}`, as today (`src/server.js:31`).

**R-7 (Should): A 401 carries a JSON error and a challenge.** D-2, D-12.
- **R-7.1** Given any request that R-2 to R-4 or R-6.1 refuses, then the body is exactly `{"error": "unauthorized"}` and the response has the header `WWW-Authenticate: Workspace-Key realm="notely"`.

### 6.2 The tag filter matches every listed tag (changes)

**R-8 (Must): `?tags=` returns only notes carrying every listed tag.** `docs/product.md:12`; A1:12.
- **R-8.1** Given notes "one" `[a]`, "two" `[a, b]` and "three" `[b]`, when `GET /notes?tags=a,b`, then the response is exactly `[two]`.
- **R-8.2** Given the same notes, when `GET /notes?tags=a`, then the response is `[two, one]`, newest first.

**R-9 (Should): The list of wanted tags is read exactly as today.** D-9; A1:12.
- **R-9.1** Given the notes of R-8.1, when `GET /notes?tags=`, then all three notes are returned.
- **R-9.2** When `GET /notes?tags=A,B`, then the same result as `?tags=a,b`.
- **R-9.3** Given only a note `[a]`, when `GET /notes?tags=a,`, then `[]`: the empty tag is also asked for (D-9).
- **R-9.4** When `GET /notes?tags=a&tags=b`, then the same result as `?tags=a,b` (RESEARCH O-B9).

### 6.3 Public share links (new)

**R-10 (Must): A note can be given a share link.** `docs/product.md:15`; D-4, D-8.
- **R-10.1** Given note 1, when `POST /notes/1/share`, then `201` and a body with the single key `url`, whose value matches `^/share/[A-Za-z0-9_-]{43}$`.

**R-11 (Must): The token cannot be guessed.** `docs/product.md:15` ("an unguessable token"); D-6.
- **R-11.1** Given 100 notes, when each is shared, then the 100 tokens are all different, and each is 43 characters of base64url.
- **R-11.2** Given the code, when it is reviewed, then the token is 32 bytes from Node's `crypto.randomBytes`, written in base64url, with no part derived from the note id or the time.

**R-12 (Must): The link shows that one note, read-only.** `docs/product.md:16`; D-7.
- **R-12.1** Given note 1 `{"text": "hello", "tags": ["a"]}` shared as url `u`, when `GET u`, then `200` and a body whose keys are exactly `id`, `text`, `tags`, with values `1`, `"hello"`, `["a"]`.

**R-13 (Must): A token that was never issued shows nothing.** D-7.
- **R-13.1** Given any server, when `GET /share/<43 base64url characters never issued>`, then `404` with `{"error": "not found"}`.

**R-14 (Must): Revoking a link stops it working.** `docs/product.md:17`; D-8.
- **R-14.1** Given note 1 shared as url `u`, when `DELETE /notes/1/share`, then `204`, and afterwards `GET u` answers `404` with `{"error": "not found"}`.

**R-15 (Should): A note has at most one live link.** D-5.
- **R-15.1** Given note 1 shared as url `u`, when `POST /notes/1/share` is sent again, then `200` with `{"url": u}`.
- **R-15.2** Given note 1 shared as `u` and then revoked, when `POST /notes/1/share`, then `201` with a url different from `u`, and `GET u` still answers `404`.

**R-16 (Should): The share routes answer 404 for a missing note or link, and read `:id` as `DELETE /notes/:id` does.** D-8.
- **R-16.1** Given no note 999, when `POST /notes/999/share`, then `404 {"error": "not found"}`.
- **R-16.2** Given note 1 with no live link, when `DELETE /notes/1/share`, then `404 {"error": "not found"}`.
- **R-16.3** Given no note 999, when `DELETE /notes/999/share`, then `404 {"error": "not found"}`.
- **R-16.4** Given note 7, when `POST /notes/0x7/share`, then `201` with a url, as `DELETE /notes/0x7` finds note 7 today (`Number(req.params.id)`, DRIFT B11; D-8).
- **R-16.5** Given any server, when `POST /notes/abc/share` or `DELETE /notes/abc/share`, then `404 {"error": "not found"}` (D-8).

**R-17 (Should): Deleting a note revokes its link.** D-8; A-4.
- **R-17.1** Given key `k` and note 1 shared as `u`, when `DELETE /notes/1` is sent with the key, then `GET u` answers `404`.

**R-18 (Should): A token is matched exactly as issued.** D-6.
- **R-18.1** Given url `/share/T`, when `GET` is sent with a different string that decodes to the same bytes as `T` (RESEARCH O-B3), then `404`.
- **R-18.2** When `GET` is sent with `T` in a different letter case, then `404`.
- **R-18.3** When `GET /SHARE/T` is sent, then `200` (route matching ignores case; the token does not).

**R-19 (Should): The share route tells caches, browsers and crawlers to keep nothing.** D-13.
- **R-19.1** Given a live url `u` and an unknown token `x`, when `GET u` and `GET /share/x` are sent, then both responses carry `Cache-Control: no-store`, `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex`.

**R-20 (Should): The three new routes never show an error page.** D-14.
- **R-20.1** Given any server, when `GET /share/%E0%A4%A` is sent, then `404`, the body is exactly `{"error": "not found"}`, and the response carries the R-19 headers.
- **R-20.2** Given the same request, then the body contains no stack frame (no `at ` line) and no file path.
- **R-20.3** Given any server, when `POST /notes/%E0%A4%A/share` or `DELETE /notes/%E0%A4%A/share` is sent, then `404`, the body is exactly `{"error": "not found"}`, and it contains no stack frame and no file path. The R-19 headers are not required on these routes (D-14).

**R-21 (Should): Links live in memory and end with the process.** A-4; `README.md:11`.
- **R-21.1** Given url `u` issued by one server instance, when a fresh instance is started (a restart) and `GET u` is sent to it, then `404`.

**R-22 (Should): The share feature adds only its three routes.** `docs/product.md:16` ("no other routes exposed"); D-7.
- **R-22.1** Given any server, when `GET /share/` (no token) or `GET /share/<live token>/x` is sent, then `404`.

### 6.4 What stays as it is (the freeze, A-3)

**R-23 (Must): Creating a note works as today, with no key.** `docs/product.md:6, 11`; A1:12.
- **R-23.1** Given a server with key `k`, when `POST /notes` is sent with `{"text": "hello", "tags": ["A"]}` and no header, then `201` with `{id, text: "hello", tags: ["a"]}`.
- **R-23.2** When `POST /notes` is sent with `{"text": "  "}`, then `400 {"error": "text required"}` (`src/server.js:11–12`).

**R-24 (Must): Listing notes works as today, with no key.** `docs/product.md:7`; A1:12.
- **R-24.1** Given a server with key `k` and notes created in the order 1, 2, 3, when `GET /notes` is sent with no header, then `200` with ids `[3, 2, 1]`.

**R-25 (Should): Behaviour outside the three changes is unchanged.** A-3 option 1 (the user's call, not yet reviewed).
- **R-25.1** Given the tests `create and list notes` and `tag filter returns tagged notes` (`test/notes.test.js:12–39`), when the suite runs, then both pass unmodified.
- **R-25.2** Given any `/notes` response, then it still carries `X-Powered-By: Express` (DRIFT B13).
- **R-25.3** Given `POST /notes` with `"tags": "x"`, or `GET /notes?tags[toString]=x`, then the status is still `500` (DRIFT B05; RESEARCH O-B8). The test asserts the status code only, never the body. It is named and commented as a known weakness kept under A-3, to be replaced when that is fixed (D-15).

**R-26 (Should): The user's documents describe the built product.** D-11; `README.md:3`; DRIFT M08. This is changed by a ticket after the gate (rule 15).
- **R-26.1** Given the change is merged, then `docs/product.md` has the heading `## F3. Public share links (built)`, and states the edges D-1 and D-3 to D-8.
- **R-26.2** Given the same, then `README.md:11` reads: "No database: in-memory store, resets on restart. No external services. One setting holds a secret: `WORKSPACE_KEY`, the key that allows deleting notes."

### 6.5 Later (recorded, not built)

**R-27 (Later): A malformed `tags` answers 400 without a stack.** A-3 option 2; DRIFT B05; LATER-1.
- **R-27.1** Given `POST /notes` with `"tags": "x"`, or `GET /notes?tags[toString]=x`, then `400` with a JSON error, and no stack in the body.

**R-28 (Later): Creating and listing notes need the key.** A-5 option 2; DRIFT B14; LATER-2.
- **R-28.1** Given key `k`, when `GET /notes` is sent with no header, then `401`.

**R-29 (Later): The product runs on a supported Node line.** A-6; LATER-3.
- **R-29.1** Given 2027-04-30 has passed, then CI and the README name a Node line still in support on the Node release schedule.

**R-30 (Later): Responses do not name the framework.** DRIFT B13; LATER-4.
- **R-30.1** Given any response, then it has no `X-Powered-By` header.

**R-31 (Later): The store and the list are bounded.** A-3 (consultant); DRIFT B17; LATER-5.
- **R-31.1** Given the store is full, when `POST /notes`, then a refusal with a stated status, and no growth.

**R-32 (Later): Excess repeated tags are refused, not cut.** A-3; RESEARCH O-B9; LATER-6.
- **R-32.1** Given 1001 `tags` parameters, then `400`, not a result filtered by the first 1000.

**R-33 (Later): A note may have several links, each revocable alone.** D-5; LATER-7.
- **R-33.1** Given two links to note 1, when one is revoked, then the other still answers `200`.

**R-34 (Later): Links expire after a set time.** D-6; LATER-8.
- **R-34.1** Given a link older than its lifetime, then `GET` answers `404`.

**R-35 (Later): `{url}` is absolute when a public address is configured.** D-4 option B; LATER-9.
- **R-35.1** Given a configured public address `P`, when a link is created, then `url` starts with `P`.

## 7. Accounts and access

### 7.1 Accounts and sign-in

Sign-up and sign-in are not applicable: the input and existing application have no account, user record, login or session (`src/server.js:3–36`; DRIFT B14 and “no statement or code about payment, accounts or sign-in” at DRIFT:195; A-2). There is no account recovery, per-user role administration or account deletion. The workspace key is a shared delete credential, not an identity; the share token is a bearer capability, not a login (docs/product.md:8,15–16; D-2, D-6). Roles below describe access, not authenticated identities; one person can occupy more than one role (A-2; S4 ruling 1 item 9).

### 7.2 Access by route

This table assumes A-5 option 1, which is **the user's urgent, unreviewed call**, and D-3 as chosen. The operator supplies an external boundary: only workspace people may reach the workspace API, and the public may reach only `GET /share/<token>` over HTTPS. The application does not implement that boundary; the existing listener serves HTTP. If the whole API is reachable from outside, anyone who reaches it can list all notes and create or revoke shares without a key (A-3, A-5; D-3; `src/server.js:19–26,39–41`). If A-5 option 2 is chosen, the key also gates create/list and share management (A-5; D-3); this table must then change.

| Action | Workspace caller with API access | Operator / any caller holding the key and API access | Link reader outside the boundary | What the application needs |
|---|---|---|---|---|
| `POST /notes` create | Yes | Yes | Boundary denies | Reach route; no key (A-3; `src/server.js:9–17`) |
| `GET /notes` and `GET /notes?tags=…` list/filter | Yes | Yes | Boundary denies | Reach route; no key; nonempty tag filter uses AND (A-3, D-9; docs/product.md:7,12) |
| `DELETE /notes/:id` delete | Only with matching key | Yes, with matching key | Boundary denies | One `X-Workspace-Key` matching nonempty usable `WORKSPACE_KEY`; check before note lookup (docs/product.md:8; D-1, D-2, D-16) |
| `POST /notes/:id/share` create/retrieve link | Yes | Yes | Boundary denies | Reach route, existing note; no key under D-3; returns same live link on repeat (D-3–D-5, D-8) |
| `DELETE /notes/:id/share` revoke link | Yes | Yes | Boundary denies | Reach route and a live link; no key under D-3 (D-3, D-8) |
| `GET /share/:token` read shared note | Yes, with live token | Yes, with live token | Yes, with live token | Exact issued token in the path; returns one note read-only (D-6, D-7) |

The boundary column is an assumption about the operator's configuration, **not** enforcement by the app (A-5). Link readers can forward a link; anyone who obtains it and reaches the public route can read that note while it is live (D-6, D-7, D-13). The link response does not expose other notes or add other share routes, but the existing `GET /notes` remains open to anyone who can reach that endpoint (D-7; A-3).

### 7.3 Limits and how access ends

- A missing, wrong, blank or repeated delete header is refused before lookup; the 401 body and challenge are specified by D-2 and D-12. Raw duplicate header lines are rejected, including when their joined value would match the key (D-2). If `WORKSPACE_KEY` is unset, empty, has leading/trailing whitespace, or contains a character outside the permitted printable ASCII range (internal spaces allowed), the server starts, prints the D-1 warning, and every delete is refused (D-1, D-16). Changing the key requires restart (D-2); that restart also loses the notes and links (A-4). A holder of the old key loses delete access once the new process runs with a different valid key; the app cannot revoke one person's copy independently.
- Workspace access ends when the operator's boundary prevents the caller reaching the API (A-5). There is no per-person account or app session to disable. Share management is not key-gated under D-3; any caller who reaches it can revoke an existing link.
- A link reader's access ends on revocation, deletion of the note or process restart; there is no time-based expiry (D-5, D-6, D-8, A-4). Unknown or inactive tokens answer 404 (D-7). The server remembers only live tokens: a revoked token is removed and forgotten. If the same 256-bit value is drawn again later, the old link could work again, in the same process or after restart; the chance is negligible, **not zero**. A draw equal to a currently live token is repeated (D-5, as clarified at records `7c3a775`). Revocation cannot recall copies, forwarded links or previews already obtained (D-13).
- There is no account-level access control or built-in public/private network separation. There is no specified note-count, list pagination or storage-size limit beyond the existing JSON body parser's limit; qs truncates over 1000 parameters in the observed case, with the consequences recorded in A-3 and RESEARCH O-B9/O-B10. These are limits of the present scope, not assurances of safety.

## 8. Data

### 8.1 Entities and fields

There are no user, account, session, payment or database entities in this cycle (A-2, A-3; DRIFT:195; README.md:11). “Personal?” below means the value can contain or expose personal information depending on use; the input does not classify actual note contents or decide a legal category. Retention in the app means process memory, not copies made elsewhere (A-4; D-13).

| Entity / field | Type and meaning | Personal? | Kept and deleted |
|---|---|---|---|
| Workspace note `id` | Number, assigned sequentially from 1 by the running app (`src/server.js:7,14`; DRIFT B09) | Can be linked to a person's note; not a user identity by itself | Lives in the note until authorized deletion or process restart; IDs restart at 1 in a fresh app (A-4; D-8). |
| Workspace note `text` | String; original nonblank text is kept without trimming (`src/server.js:10–14`; DRIFT B02) | May contain personal or sensitive content; unknown until supplied | Same lifetime and deletion as its note. |
| Workspace note `tags` | Array of strings; submitted elements are stringified and lowercased, duplicates and empty strings retained (`src/server.js:10,14`; DRIFT B06) | May contain personal or sensitive content; unknown until supplied | Same lifetime and deletion as its note; omitted tags default to `[]`. |
| Live share token | 43-character base64url string from 32 cryptographically random bytes, used as the exact lookup string (D-6) | Bearer secret; can expose the associated note to its holder | In memory only until revoke, note delete or restart (D-5, D-6, D-8, A-4); no timer expiry. Removed on revocation, not retained as a revoked record (D-5 as clarified at `7c3a775`). |
| Live share association | Association of one live token to one note; one live link per note (D-5, D-6) | Can connect a bearer capability to note content; treat as sensitive with the note | Removed with the token; new live-token collisions are redrawn. Data structure beyond D-6's in-memory map is not specified. |
| Next note ID | Process-local number counter, initially 1 (`src/server.js:7,14`) | Not a user record; its value can reveal creation activity | Process lifetime; reset on restart. It is not an independently deletable note. |

The returned `url` is a **relative path**, `/share/<token>`, not a separately persisted entity; the client supplies the public origin (D-4). A live share returns only `{id,text,tags}` for that note (D-7). Data format for the association and token storage must satisfy D-5/D-6, not add a new persistent entity. Because the server forgets revoked tokens and all memory on restart, the old token could be randomly drawn again; D-5 explicitly calls the chance negligible, not zero.

### 8.2 Outside the note and share store

- `WORKSPACE_KEY` is an operator-provided environment string, not a note field or account; it is a shared secret and may be sensitive. It remains in the server's environment for that process, and changing it requires restart (D-1, D-2, D-16). This specification does not establish how the operator's environment is stored or erased outside the process. `PORT` is an operator-provided environment value or default `3000`, not note data (`src/server.js:40–41`; README.md:8); its external retention is likewise not specified.
- The existing listener logs `notely on :<port>` at startup (`src/server.js:41`); D-1/D-16 add the specified warning when delete is disabled. Existing malformed input can produce stack frames and absolute server paths in error responses and logs in the observed environment (DRIFT B05; RESEARCH O-B8/O-B9; A-3). This is retained under the freeze. The application has no specified request/audit log, log retention period, or log deletion policy; do not infer their absence in the operator's infrastructure.
- The external boundary, HTTPS termination, clients, browsers, intermediaries and recipients are outside this store (A-5; D-13). Share URLs contain the bearer token in the path; URL-bearing logs, history, forwarding and previews can retain it or note content outside the app. Their actual configuration, retention, personal-data content and deletion are not specified (RESEARCH O-B11; D-13). `no-store`, `no-referrer` and `noindex` are response directives, not a guarantee that copies disappear (D-13). The user supplies and operates the boundary; this cycle does not build or configure it (A-5; §4 OUT-4).

### 8.3 Migration and deletion on deployment

There is no persistent database or migration of stored records (README.md:11; A-4). A deployment that stops/restarts the existing process loses its in-memory notes and resets the counter; the new process starts empty. Existing clients must create notes again; this version does not transfer them. Future live links are likewise lost at restart; there are no existing F3 links in the baseline (docs/product.md:14; A-4). This describes a restart-based deployment, not a promise about any unexamined deployment method. A new process has its own store; no cross-process shared state is specified (A-4).

## 9. Money

Money features are not applicable: no pricing, billing, payment, subscriptions, refunds, purchases, taxes or financial records are specified in the product input or existing app (DRIFT:195; `src/server.js:3–36`; A-2, A-3). “SaaS” in README.md:3 does not establish a price or payment flow. There is no in-product charge or money entity specified by this cycle.

The operator is responsible for arranging the external access boundary and HTTPS described by A-5. Any hosting, network, certificate or operational costs depend on the operator's choices; the input gives no provider, price or cost allocation beyond that responsibility. This factory does not purchase, deploy or configure those services (A-5; §4 OUT-4; RULES rule 3).

## 10. — drafted in S5–S8

## 11. — drafted in S5–S8

## 12. — drafted in S5–S8

## 13. — drafted in S5–S8

## 14. Risks — drafted in S5–S8

## 15. — drafted in S5–S8

## 16. What only the user can do — drafted in S5–S8

## 17. Glossary

| Term | Meaning here |
|---|---|
| **Note** | `{id, text, tags}` (`docs/product.md:6`), kept in memory (`README.md:11`) |
| **Tag** | A string on a note, lowercased on save (`docs/product.md:11`) |
| **AND match** | A note matches `?tags=a,b` only if it carries every listed tag (`docs/product.md:12`) |
| **Workspace** | The one set of notes a server holds (`docs/product.md:3`). There is one per server process (A-4). |
| **Workspace key** | The value of the `WORKSPACE_KEY` setting. Sent in the `X-Workspace-Key` header to delete a note (`docs/product.md:8`). The only secret (D-11). |
| **Operator** | Whoever runs the server and holds the workspace key (A-2) |
| **Workspace caller** | Anyone who reaches the API inside the operator's boundary (A-2, A-5) |
| **Link reader** | Someone outside the workspace who holds a share link (A-2) |
| **Share link** | The path `/share/<token>` (D-4), returned as `{url}` (`docs/product.md:15`) |
| **Token** | 43 base64url characters from 32 random bytes (D-6), matched exactly as issued |
| **Live link** | A link not yet revoked, whose note still exists, issued since the last restart (D-5, D-8, A-4) |
| **Revoke** | `DELETE /notes/:id/share`; the token never works again (`docs/product.md:17`; D-5) |
| **Boundary** | The operator's arrangement that exposes only `GET /share/<token>` to the public (A-5) |
| **The freeze** | "Nothing else changes: the other behaviours stay as the code has them for now" (A1:12), read as A-3 option 1 |
| **A1:12** | `tsf/source/2026-12-10-run2-A1-answer.md:12`, the user's answer |
| **D-n / A-n** | An entry in `tsf/DECISIONS.md` / `tsf/ASSUMPTIONS.md` |
| **DRIFT Xnn** | A row of `tsf/spec/DRIFT.md` |
| **RESEARCH O-Bn** | A finding of `tsf/spec/RESEARCH.md` |
