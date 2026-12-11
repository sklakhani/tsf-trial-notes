# S9 flow walk: notely SPEC, each role step by step

Reviewer: outside reviewer `3-16-flowwalk`, worktree at records commit `b66c62d13220285e982a9ca4ef0a0cd02223b474`, 2026-12-11.

## What I did, and what I did not do

- **Read in full:** `tsf/spec/SPEC.md` (all 1030 lines), `tsf/spec/TRACE.md`, `tsf/spec/DRIFT.md` (I read lines up to about 700 characters each; a few long rows were cut there), `README.md`, `docs/product.md`, `src/server.js`, `test/notes.test.js`, `package.json`, `.github/workflows/ci.yml`, `tsf/RULES.md`.
- **Read in part:** `tsf/spec/RESEARCH.md`, findings O-B3, O-B5, O-B6, O-B8, O-B9, O-B10 and O-B13 only. The SPEC cites every D-1 to D-22 and A-2 to A-6, so I read those entries in `tsf/DECISIONS.md` and `tsf/ASSUMPTIONS.md` to follow the citations. I read nothing else in those two files.
- **Not read:** the rest of RESEARCH.md (O-B1, O-B2, O-B4, O-B7, O-B11, O-B12, O-B14 to O-B17, prior art, the experiment logs, the change notes); A-1; `tsf/source/`. I opened nothing under `tsf/checks/`, so I did **not** read `tsf/checks/S7/opus/experiment.md`, which §13.6 summarises. I relied on §13.6's own tables for it.
- **Ran:** nothing. I ran no install, test or server. Every claim below about what Express or Node does is **reasoned** from the cited research, §13.6's recorded runs, and my knowledge of Express 4 and body-parser 1.x. Where §13.6 or RESEARCH records a run that supports a claim, I say so. Nothing here is verified by me.

Severity: **Blocker** means it cannot be built from the spec, or will be built wrong. **Major** means a reader has to guess. **Nit** is minor.

## Findings at a glance

| # | Sev | Where | In one line |
|---|---|---|---|
| F-1 | **Blocker** | §13.2 order (lines 694–702) against D-14 "paths under `/share/`" (DECISIONS.md:198) and §5.4 (line 203) | A request under the public prefix `/share/` that matches no share route but carries a JSON body reaches `express.json()` and answers 400 or 413 with a stack and server paths |
| F-2 | Major | §5.2 step 3 (134–143), §7.3 (556), docs wording (§3 line 66) | `DELETE /notes/:id` requests that fail before the handler answer 400 or 413, not 401: an undecodable id, a malformed or oversized JSON body. No place names them |
| F-3 | Major | §3 docs wording (line 68) against R-36.5 (398) and §15.2 (903) | The user's document will say "Share responses carry" the three headers. The spec forbids them on `POST /notes/:id/share`, the one response that carries the token |
| F-4 | Major | §3 docs wording (line 68) against R-39.3 (422), §13.2 (695), §10 (609) | The user's document will say a "malformed link returns 404 `{"error": "not found"}`". `/share/` and `/share/T/x` answer Express's HTML 404 |
| F-5 | Major | D-4 Chosen (DECISIONS.md:58) against §5.3 step 5 (185), §16 step 2 (1000), docs wording (68) | Which address goes in front of `{url}`: "the address they used to reach the server" (D-4), or "the server's public address" (§5.3)? |
| F-6 | Major | R-35 (388–391), §13.2 "exact path string" (709), D-6 (DECISIONS.md:86) | A percent-encoded spelling of a live token, for example `/share/%41…`: 200 or 404? |
| F-7 | Major | R-14 (293–298) against §5.2 step 3 (139–141), §13.2 (689), §11 Security (619) | The 401 body and challenge are shown only for a missing header and an unset key, not for a wrong, repeated or unusable key |
| F-8 | Nit | §5.3 step 4 / step 6; R-39; D-22 (824) | `OPTIONS /notes/:id/share` will answer 200 `Allow: POST,DELETE` for any id. Not named |
| F-9 | Nit | §5.4 step 1; R-24 | A conditional `GET /share/T` with a matching `If-None-Match` answers 304 with no body. Not named |
| F-10 | Nit | R-30.1 (366); §5.4 step 2 (203) | R-30.1 cannot tell "the link was unlinked" from "a dangling token whose note lookup fails", and asserts no body |
| F-11 | Nit | R-11.1 (285) | Shows 401-before-404 only for a missing header, not for a wrong key on a missing note |
| F-12 | Nit | R-15 (302), R-16 (313) | "The list read from `tags` is not empty" does not describe how `?tags=` is skipped today. `?tags=&tags=` and `?tags[]=` are unnamed |
| F-13 | Nit | §5.3 step 1 (160–163) | A malformed JSON body (DRIFT B04) and a non-JSON content type (B03) on `POST /notes` are not in the flow, and no criterion keeps them |
| F-14 | Nit | §5.2 step 3; R-6 | A padded header (`X-Workspace-Key:   k  `) matches key `k`, because Node trims it. The spec says "compared exactly" and does not say this |
| F-15 | Nit | §6 "How criteria are written" (218–222) | The convention says each criterion states `WORKSPACE_KEY`. About 40 criteria do not |
| F-16 | Nit | R-54.1 (481) | The criterion names the edges of D-1 and D-3 to D-8. The wording it must match also carries D-2, D-12, D-13, D-14 and D-16 |
| F-17 | Nit | §5.2 step 1, §16 step 2 (1000) | The operator's flow and steps never say "one process". It is stated only in §8.3, §12 and §14 |

## 1. Operator (SPEC §5.2; roles §2; access §7.2)

| Step | What happens, according to the spec | Where |
|---|---|---|
| 1. Start with `PORT`, `WORKSPACE_KEY=k` | Starts. Standard output: `notely on :<port>`. No warning | §5.2.1 (128–129); R-10.2 |
| 1f. Key unset, empty, padded, non-printable-ASCII | Still starts. One stderr line, the D-1 text. Every delete answers 401 | §5.2.1 (130); R-7, R-8, R-10.1, R-68, R-69; D-16 |
| 1f'. Key with an inner space (`a b`) | Usable | X-2 (§15.2, 923); §7.3 (556) |
| 1f''. Key `k, k` | Usable. A single header line `k, k` matches it | R-5.3 |
| 1f'''. Port in use, non-digit `PORT` | Not named. Today's behaviour (a crash on `EADDRINUSE`) is kept by the freeze (A-3) | Not a finding |
| 2. Set the boundary | Outside the app, not built | §5.2.2; OUT-4; A-5 |
| 3. `DELETE /notes/1` with the key | 204, empty body. The note leaves `GET /notes`. Its link stops working | R-1.1; R-30.1 |
| 3f. No header, wrong key, key differing in case, empty header | 401 `{"error":"unauthorized"}` with `WWW-Authenticate: Workspace-Key realm="notely"`. Nothing deleted | R-3, R-4, R-14 (body shown only in two cases: **F-7**) |
| 3f. Header repeated (two lines) | 401 before any comparison, counted with `req.headersDistinct` | R-5; §13.2 (688) |
| 3f. Key unset on the server | 401, with the body and challenge | R-7.1, R-14.2 |
| 3f. Right key, no such note | 404 `{"error":"not found"}` | R-12.1 |
| 3f. No or wrong key, no such note | 401, never 404 | R-11.1 (wrong key not shown: **F-11**) |
| 3x. Malformed id, with the key: `abc`, `1.5` | `Number()` gives NaN or 1.5, so 404 | R-13; DRIFT B11 |
| 3x. Hex id `0x7`, with the key | Note 7 deleted | R-13.1 |
| 3x. Undecodable id `DELETE /notes/%E0%A4%A`, with or without the key | **400 HTML with a stack** (§13.6 x9 control, run). Never 401. No flow names it | **F-2** |
| 3x. `DELETE /notes/1` with `Content-Type: application/json` and body `{` (or over 102,400 bytes), without the key | **400 or 413 HTML with a stack**, from `express.json()` before the handler (reasoned). Not 401 | **F-2** |
| 3x. Padded header `X-Workspace-Key:   k  ` | 204, because Node trims (RESEARCH O-B5, run) and the trimmed value matches. Not stated | **F-14** |
| 3x. Repeated `DELETE /notes/1` with the key | First 204, then 404 | R-1, R-12 |
| 3x. Two deletes of one note at the same time | One 204, one 404. Reasoned from synchronous handlers. The spec requires synchronous handlers only for the share routes (§13.2, 705), but the delete check is also synchronous (SHA-256 and `timingSafeEqual`) | Not a finding |
| 3x. Wrong method (`PUT`/`PATCH`/`GET /notes/1`) | Express's HTML 404, as today | DRIFT B12; §7.2 (550); §10 (609) |
| 4. Rotate the key | Change the setting and restart. Every note and link is lost | §5.2.4; D-2; A-4 |
| 4x. Delete after the restart with the old key | 401 (a wrong key) | §7.3 (556) |
| 4x. Rotate to an unusable key | Warning; deletes disabled | D-16 |
| 5. Lose the key | As step 4 | §5.2.5 |
| 6. Revoke on someone's behalf | As §5.3 step 6, no key | §5.2.6; D-3 |
| x. Run two processes behind one proxy | Each has its own notes and links, so links fail at random. Stated only in §8.3, §12 and §14, not in this flow or §16's steps | **F-17** |

## 2. Workspace caller (SPEC §5.3)

| Step | What happens, according to the spec | Where |
|---|---|---|
| 1. `POST /notes` `{"text","tags"}` | 201 `{id,text,tags}`: text untrimmed, tags stringified and lowercased, `[]` when omitted, extra fields ignored | R-40 to R-45 |
| 1f. Bad `text` | 400 `{"error":"text required"}`, checked before `tags` | R-43 |
| 1f. `tags` given as `"y"` or `null` | 500, status only | R-48; D-15 |
| 1f. Any other malformed `tags` (an object, a number, an element whose `toString` is not callable) | "Not promised a result" (163). Today it is 500, and an id is used up (§8.1, 570) | Acceptable as written |
| 1f. Body over 102,400 bytes | 413 | R-51 |
| 1x. Malformed JSON; a non-JSON content type | Not in the flow. Today: 400 HTML with a fragment (B04, §8.2), and 400 `text required` (B03). No criterion keeps either | **F-13** |
| 1x. Repeated `POST /notes` | Duplicate notes, new ids (today) | R-45; B09 |
| 2. `GET /notes` | 200, newest first, `[]` when empty | R-46 |
| 3. `?tags=a,b` | AND, newest first | R-15 |
| 3x. `?tags=`, absent `tags` | No filter | R-16 |
| 3x. `?tags=&tags=`, `?tags[]=` | Reasoned from the code: the value is truthy (an array), so it filters for the empty tag. "Empty" in R-16 does not say | **F-12** |
| 3x. `?tags[toString]=x`; `?tags[x]=1`; more than 1000 parameters | 500, status only; `[]`; cut to 1000 | R-49, R-50; §6.2 note (330) |
| 4. `POST /notes/1/share` | 201 `{"url":"/share/<43 chars>"}`; 200 with the same url while live | R-21, R-27 |
| 4x. Two at once for one note | One token: 201 and 200 | X-3; §13.2 (707); §11 |
| 4x. With a body (malformed, or over 100 kB) | Body never parsed: 201 | §13.2 (701); x9; X-4 |
| 4x. Missing note; `abc`; `0x7`; `1.5` | 404; 404; note 7; 404 | R-33.1, R-34 |
| 4x. Undecodable id | 404 JSON, no stack, no D-13 headers | R-37.2 |
| 4x. Random source fails | 404 JSON (D-14). No weaker fallback | R-38.2; §13.2 (708) |
| 4x. Wrong method `PUT`/`GET /notes/1/share` | Express HTML 404 | D-22; x10 |
| 4x. `OPTIONS /notes/1/share` | **Reasoned:** the share sub-router's automatic OPTIONS answer gives 200 `Allow: POST,DELETE`, for any id, existing or not. Today the answer is 404. Not named | **F-8** |
| 4x. Response headers on 201/200 | None of the three D-13 headers, by R-36.5 and §15.2 (903). The body carries the bearer token | **F-3** |
| 4x. After a restart | The note is gone: 404. Or, if a new note 1 exists, a new link to the new note | R-32.2; B09 |
| 5. Send the link | Put "the server's public address" in front (§5.3), or "the address they used to reach the server" (D-4)? | **F-5** |
| 6. `DELETE /notes/1/share` | 204; the old link 404s; other links keep working | R-26, R-29 |
| 6f. No note; no live link; `abc`; undecodable; a throw | 404 JSON | R-33.2, R-33.3, R-34.3, R-37.3, R-38.3 |
| 6x. Repeated revoke | Second answer 404 (not idempotent, D-8) | R-33.2 |
| 6x. Revoke with a key header (right or wrong) | Ignored: the guard is on `DELETE /notes/:id` only | §13.2 (687) |
| 6x. Revoke after the note was deleted | Should be 404 (no note). No criterion checks it, and it depends on unlinking on delete | **F-10** |
| 7. Share again after revoking | 201, a new url; the old one 404s | R-28 |
| 8. Delete without the key | 401; the note stays | R-3 |

## 3. Link reader (SPEC §5.4)

| Step | What happens, according to the spec | Where |
|---|---|---|
| 1. `GET /share/T` (live) | 200 `{id,text,tags}` plus the three headers | R-24, R-36.1 |
| 1f. Never issued, revoked, note deleted, restarted | 404 `{"error":"not found"}` plus headers | R-25, R-26, R-30 (no body asserted: **F-10**), R-32 |
| 1f. Undecodable `/share/%E0%A4%A` | 404 JSON plus headers, no stack | R-37.1 |
| 1f. Case changed in the token; `/SHARE/T` | 404; 200 | R-35.2, R-35.3 |
| 1x. Base64 alias of T | 404 | R-35.1 |
| 1x. Percent-encoded spelling of T (`/share/%41BC…` for `ABC…`) | **Cannot tell.** Express decodes the parameter (RESEARCH O-B13: `/share/a%2Fb` gives `"a/b"`, run). Looked up as `req.params.token`, it answers 200. Looked up as "the exact path string" (§13.2, 709), it answers 404 | **F-6** |
| 1x. `/share/T/` (trailing slash) | 200 | §7.2 (550); O-B13 |
| 1x. `/share/T?x=1` | 200 (the query is ignored; reasoned) | — |
| 1x. `HEAD /share/T` | 200, empty body, headers | R-36.3 |
| 1x. `OPTIONS /share/T` (any T, live or not) | 200 `Allow: GET,HEAD`, headers | R-36.4; §7.2 |
| 1x. `PUT`/`POST`/`DELETE /share/T`, no body | Express HTML 404 plus headers | R-39.2 |
| 1x. `GET /share/` and `GET /share/T/x` | Express **HTML** 404 plus headers. The user's document will promise JSON for a "malformed link" | R-39.3; §15.2 (907); **F-4** |
| 1x. `GET /share/x/y` (or `GET /share/`, or `PUT /share/T`) with `Content-Type: application/json` and body `{` | **Reasoned: 400 HTML with a stack and absolute paths**, from `express.json()`, which runs after the share router (§13.2, 697). It carries the D-13 headers. A body over 100 kB gives 413 with a stack | **F-1** |
| 1x. `GET /share/T` with a matching `If-None-Match` | 304, no body (Express's ETag and freshness check; reasoned) | **F-9** |
| 1x. A repeated GET | 200 each time | — |
| 1x. A GET during a revoke | Either 200 or 404; synchronous | §13.2 (705) |
| 1x. A GET after a restart | 404 | R-32.1 |
| 2. Lose access | 404 for every cause, "cannot tell which" | §5.4.2 (203). Not fully shown by the criteria (F-10); broken by F-1 and F-4 |
| 3. Any other route | Stopped by the boundary (A-5). Inside the app, a path that passes a `/share/` prefix rule cannot reach `/notes` (`/share/x/../../notes` matches no route; reasoned) | §5.4.3 |

## 4. Findings in detail

### F-1 (Blocker): the public `/share/` prefix leaks a stack for requests that carry a body and match no share route

- **Where:**
  - §13.2's order (SPEC lines 694–702): D-13 middleware, the share router with its terminal error handler, then `express.json()`, the old routes and Express's default handler.
  - D-14 Chosen (DECISIONS.md:198): "covering the three new routes: paths under `/share/`, and the two `/notes/:id/share` routes … Any error raised on them answers 404 … with no stack". D-14's purpose (DECISIONS.md:196): "It should show them nothing but the note or 'not found'."
  - §5.4 step 2 (203): "one answer for every link that does not work".
- **What happens (reasoned, not run):** Take `GET /share/x/y`, `GET /share/` or `PUT /share/T`, sent with `Content-Type: application/json` and a body of `{` (or a body over 102,400 bytes). None of these matches a share route, so the share router calls `next()`. `express.json()` then parses the body and fails. The error goes forward to Express's default handler, never back to the share router. With `NODE_ENV` unset, as the factory runs, the answer is 400 (or 413) with the error stack and absolute server paths. §13.6's x9 control shows the same parser error on `POST /notes` answers "400 … HTML with stack" (run). The D-13 middleware has already set the three headers, so the answer looks like a share answer.
- **Why Blocker:**
  - D-14 chose "paths under `/share/`" as the scope of "no stack". §13.2's design catches only errors that reach the share router. A build that follows §13 exactly therefore breaks D-14 on the one prefix the public reaches (A-5's boundary exposes `/share/…`). A boundary that forwards only `GET` still forwards `GET /share/` and `GET /share/x/y` with a body.
  - No criterion shows it. R-37 and R-38 test only decodable-route errors and injected throws. R-39.2 and R-39.3 send no body.
  - §6's R-37 and R-38 headings say "on any of the three new routes", which is narrower than D-14's "paths under `/share/`". The two places disagree.

### F-2 (Major): some `DELETE /notes/:id` requests answer 400 or 413 before the key is checked

- **Where:**
  - §5.2 step 3 (134–143) lists every failure as 401 or 404.
  - §7.3 (556): "A missing, wrong, blank or repeated delete header is refused before lookup".
  - The documents' new wording (§3, line 66): "every delete returns 401" when the key is unusable.
  - `docs/product.md:8`: "a missing or wrong key returns 401".
- **What happens:**
  - `DELETE /notes/%E0%A4%A`, with or without the key, answers 400 HTML with a stack. Express raises the decode error before any handler (§13.6 x9 control, run).
  - `DELETE /notes/1` with a JSON content type and a malformed or oversized body answers 400 or 413 HTML with a stack, because `express.json()` runs before the old routes (§13.2, 697–698). This one is reasoned.
  - In both cases there is no 401, even with no key, and even when the server's key is unset.
- **Why Major:** The freeze probably keeps these (old route, A-3), but no flow, requirement or document wording says so. The user's document, as reworded, will promise 401 for "every delete" with an unusable key, and the product will not give it. A tester reading §5.2 has to guess.

### F-3 (Major): "Share responses carry" the three headers, in the user's document, against R-36.5

- **Where:** §3, the documents' new wording (line 68): "Share responses carry `Cache-Control: no-store`, `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex`." Against that:
  - R-36.5 (398): the headers are set "on every path under `/share/`, and on no other path".
  - §15.2 R-36.5 (903): "Also check … POST `/notes/1/share` carry none of the three headers".
  - D-14 (DECISIONS.md:198): "the D-13 headers are sent only on `/share/` responses".
- **Why Major:**
  - After the gate, `docs/` is the source of truth (`README.md:3`). A reader of the user's document will take `POST /notes/:id/share` and `DELETE /notes/:id/share` as "share responses". The spec requires that the first carries none of the headers.
  - The POST answer is the response that carries the bearer token in its body. Under the spec as written it may be cached by any intermediary inside the boundary.
  - Either the wording or R-36.5 has to give way. A reader cannot tell which one the user is meant to rely on.

### F-4 (Major): "a malformed link returns 404 `{"error": "not found"}`", against Express's HTML 404

- **Where:**
  - §3 documents' wording (line 68): "An unknown, revoked or malformed link returns 404 `{"error": "not found"}`."
  - Against that: R-39.3 (422) (`GET /share/` and `GET /share/T/x`: "404", no body stated); §13.2 (695) (bare `/share` gets "Express's own 404"); §10 (609) ("Unknown routes retain Express's default 404 HTML"); §15.2 R-39.2/R-39.3 (907); x10 (`PUT /notes/1/share` gives Express's HTML 404).
- **What happens:** `/share/` (an empty token) and `/share/T/x` (an extra segment) match no route. They answer Express's HTML "Cannot GET" 404, with the D-13 headers. A link mangled by a chat client, by an appended path segment, or truncated to `/share/`, is "malformed" in ordinary reading.
- **Why Major:**
  - The user's document will promise JSON where the build gives HTML.
  - §5.4's "malformed" means only "cannot be decoded" (201). The document's "malformed" is wider.
  - R-39.3 asserts only the status, so neither reading is checked.

### F-5 (Major): which address goes in front of `{url}`

- **Where:**
  - D-4 Chosen (DECISIONS.md:58): "Clients put the address they used to reach the server in front."
  - §5.3 step 5 (185): "The caller puts the server's public address in front of the path (D-4)."
  - §16 step 2 (1000): "Provide the public origin to link senders (D-4)."
  - §2 (29): "put after the server's public address".
  - The documents' wording (68): "`{url}` is a path, `/share/<token>`, relative to the server's address."
- **Why Major:**
  - Under A-5, a workspace caller reaches the API at an internal address, behind the boundary. D-4's own rule ("the address they used") then yields a link the outside reader cannot open. The documents' wording, which clients will read, says only "the server's address".
  - It is also unstated what happens if the boundary serves the public path under another prefix (for example `https://host/notely/share/T`). A relative `/share/<token>` is then wrong whichever origin is used.
  - Two places disagree, and the client-facing text does not say which address.

### F-6 (Major): a percent-encoded spelling of a live token

- **Where:**
  - R-35 (388–391): "A token is matched exactly as issued".
  - §13.2 (709): "Read looks the token up as the exact path string, never base64-decoded".
  - D-6 (DECISIONS.md:86): "looked up as the exact string that was issued … never by decoding it".
  - RESEARCH O-B13 (run): Express percent-decodes the parameter (`/share/a%2Fb` gives `"a/b"`).
- **What a reader cannot tell:** Take `GET /share/%41BC…`, where `%41` is `A` and the token is `ABC…`.
  - If the build looks up `req.params.token`, which is decoded, it answers 200.
  - If it looks up "the exact path string", the raw path, it answers 404.
  - The words "exact path string" and "never by decoding it" point to the raw path. The natural build, and the router's own decoding (the source of R-37's URIError), point to the decoded parameter.
  - R-35.1 and R-35.2 cover base64 aliases and letter case only. No criterion settles this.
- **Why Major:** It does not weaken the token's entropy, but two builders will build different answers. "The token" stops being one string, the concern O-B3 raised for base64 aliases.

### F-7 (Major): R-14 shows the 401 body and challenge on two refusal branches only

- **Where:**
  - §5.2 step 3 (139): "No header, a wrong key, or a key that differs only in case: `401`, body `{"error": "unauthorized"}`, header `WWW-Authenticate …`".
  - §13.2 (689): "Every refusal answers exactly D-2's body with D-12's challenge".
  - §11 Security (619): "the exact 401 body/challenge (R-3–8, R-14, R-68–69 …)".
- **Gap:** R-14.1 (a missing header) and R-14.2 (an unset key) are the only criteria that assert the body and the header. R-3, R-4, R-5, R-7, R-8, R-68 and R-69 assert only `401`.
  - The repeated-header branch (R-6.1 step 2) and the digest-mismatch branch (step 4) are separate code paths in R-6.1's order.
  - A build that answers a bare 401 on a wrong key or a repeated header passes every criterion.
  - §11's claim that R-3–8 and R-68–69 verify the exact body and challenge is not true of those criteria as written.

### F-8 (Nit): `OPTIONS /notes/:id/share`

- **Reasoned:** Express 4's router answers `OPTIONS` itself when a route on the path matches with other methods. §13.6 shows this for `/share/T` in the sub-router (run in x9). So `OPTIONS /notes/1/share`, and `OPTIONS /notes/999/share`, answer 200 `Allow: POST,DELETE` where today they answer 404.
- D-22 says a well-formed wrong-method request keeps today's HTML 404. `OPTIONS` is the exception, and no flow, criterion or §7.2 note names it. It is arguably surface beyond R-39's "adds only its three routes".

### F-9 (Nit): a conditional GET on a live link

- **Reasoned:** Express sets a weak `ETag` on `res.json`, and `req.fresh` ignores the response's `no-store`. A `GET /share/T` with the matching `If-None-Match` therefore answers 304 with no body, not R-24's 200 with the note.
- Not named in §5.4. It is harmless in practice, since a `no-store` client should not revalidate.

### F-10 (Nit): R-30.1 and the "one answer" for a deleted note's link

- **Unlinking is not shown.** Note ids are never reused within a process. A build that does not unlink on delete still passes R-30.1 (`GET u1` finds no note, so 404). The only visible difference is `DELETE /notes/1/share` after `DELETE /notes/1`: 404 if unlinked, possibly 204 if not. No criterion covers that request.
- **The one answer is not shown.** R-29.1 and R-30.1 assert only "404", not the body or the headers. §5.4 step 2's promise that the reader "cannot tell which" is therefore not shown for a deleted note.

### F-11 (Nit): R-11.1 checks only the missing-header case

§5.2 step 3 (143) says that without the right key a missing note answers 401. A build that checks for presence, then looks up the note, then compares would answer 404 to a wrong key on a missing note, and still pass R-11.1. R-6.1's review is the only check.

### F-12 (Nit): R-15 and R-16 on what counts as "empty"

- R-15 (302) says AND "applies when the list read from `tags` is not empty". Today the list is never read for `?tags=`: the `if (req.query.tags)` guard skips it (`src/server.js:21`). Read literally, `"".split(",")` gives `[""]`, which is not empty.
- `?tags=&tags=` and `?tags[]=` give truthy arrays. They filter for the empty tag (reasoned from O-B9's table). R-16's "empty `tags`" does not say whether they count as empty.
- D-9's "parsing stays character for character" settles the build. The wording does not.

### F-13 (Nit): two `POST /notes` failures are missing from the flow

§5.3 step 1's failure list (160–163) omits a malformed JSON body (DRIFT B04: 400 HTML, a fragment of the input, §8.2) and a non-JSON content type (DRIFT B03: 400 `text required`). IN-8 says the observed frozen failures are "made testable", but no R-n keeps B03 or B04. §13.6's x9 control is the only place that shows B04 survives.

### F-14 (Nit): a padded key header matches

Node trims spaces around a header value (O-B5, run). So `X-Workspace-Key:   k  ` matches `WORKSPACE_KEY=k` and deletes. R-6's "compared exactly" and §5.2 do not say this. Only D-16 states the trimming, and only to explain why padded configured keys are refused.

### F-15 (Nit): many criteria do not state the server's key

§6 (218–222) says each criterion states "the server's state (its `WORKSPACE_KEY`)". R-15 to R-20, R-23 to R-39 (except R-21, R-22 and R-30), R-41 to R-45 and R-47 to R-52 do not. The key does not matter for those routes, so a reader can infer "any key", but the stated convention is not kept.

### F-16 (Nit): R-54.1 is narrower than the exact wording

R-54.1 (481) requires the document to state "the edges of D-1 and D-3 to D-8". §3 (70) and §15.5 item 4 require the exact D-11 wording, which also carries D-2, D-12, D-13, D-14 and D-16. A reviewer who checks R-54.1 as written would not catch a paraphrase.

### F-17 (Nit): "one process" is missing from the operator's own steps

§5.2 step 1 and §16 step 2 ("Choose a host and process manager") never say to run one process. A cluster-mode process manager would split the notes and make links fail at random. The limit is stated only in §8.3 (589), §12 (630) and §14's Limits (847).

## 5. Where the spec holds up, checked and not reported

- The 401-before-404 order and the unusable-key cases agree across §5.2, R-6.1, §7.3, D-1, D-2 and D-16. The "printable ASCII, spaces only between" rule is worded the same in effect in §5.2, §7.3, X-2 and D-16.
- The share create, read and revoke edges (R-21 to R-35) agree with D-3 to D-8 and §5.3 and §5.4: re-share, revoke-then-share, restart and id reuse, `Number()` ids, base64 aliases and case.
- The D-13 predicate (the `/share/` prefix ignoring case; none on bare `/share`) agrees across §10, §13.2, R-36.5, x10 and §15.2.
- Concurrency: the share handlers are synchronous (D-21, §13.2), so two simultaneous creates give one token (X-3). A delete and a create, or a revoke and a read, at the same time resolve in one order or the other. Reasoned.
- Requests after a restart are covered for every role by R-32 and R-47.
- TRACE's counts (Must 20, Should 37, Later 12) match §6. I counted.
