# DECISIONS.md — every choice the factory made

One entry per choice, D-1, D-2, ... Each stands alone: someone who has read nothing else can understand it and choose. The review run is built from these.

Format (TSF 0.6.1, section 5):

```
## D-<n>   <date and time>   <run and stage>
About / Why it matters / Options / Chosen / Why / Recommended / If wrong / Consultant / Affects / Whose call / Reviewed / Applied
```

## D-1   2026-12-10T23:55Z   run 3, S2
About: What deleting a note does when the server was started without `WORKSPACE_KEY`, or with it set to an empty string. docs/product.md:8 says the header must match "the server's `WORKSPACE_KEY` env var", and does not say what happens when there is none.
Why it matters: Today anyone can delete. After this change, an operator who has not set the key either loses the ability to delete, or keeps an open delete without knowing it.
Options: A. Fail closed: every delete returns 401, the server still starts and prints one warning line that deletes are disabled. B. The server refuses to start without a non-empty key. C. Fail open: deletes need no key when none is set.
Chosen: A. Fail closed: when `WORKSPACE_KEY` is unset or empty, every delete returns 401 and deletes nothing; the server still starts and prints one warning line that deletes are disabled. The line goes to standard error when the server starts, and reads: `notely: WORKSPACE_KEY is not set or is not usable (no leading or trailing spaces, printable ASCII only); deleting notes is disabled` (ruled 2026-12-11, at Opus's S4 question Q3; reworded the same day after s5check's check, so that it is also true for a key that is set but unusable, D-16). An empty value counts as unset, so an empty header can never match it.
Why: Decision panel 1, unanimous (tsf/checks/panel/decision-1/RULING.md). It is the document's own wording: no header can match a key that is not set (docs/product.md:8). The server keeps starting as it does today (src/server.js:39–41).
Recommended: A. It matches the document's words (a missing or wrong key returns 401, and nothing can match an unset key), keeps creating and listing working (the freeze, A-3), and never deletes without a key. B stops a working product from starting at all; C silently keeps the drift the user asked to close.
If wrong: Easy to change before or after the build: one condition at startup or in the handler.
Consultant: raised this question (tsf/checks/consultant/S2-report.md); gave no answer of its own.
Affects: R for the delete guard; SPEC sections 5, 7, 11, 14, 16; the README change.
Whose call: panel
Reviewed: 2026-12-11: decision panel 1, unanimous A; 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## D-2   2026-12-10T23:55Z   run 3, S2
About: How the delete key is checked. (1) The header value must equal `WORKSPACE_KEY` byte for byte, case-sensitive, compared in constant time. (2) The key is checked before the note is looked up, so a caller without the key gets 401 whether or not the note exists. (3) The 401 body is JSON `{"error": "unauthorized"}`, like the code's other errors (`{"error": "not found"}`, src/server.js:31).
Why it matters: (1) A loose or timing-leaky comparison weakens the only guard. (2) Checking existence first would tell a caller without the key which note ids exist (DRIFT B11). (3) Clients see one error shape.
Options: (1) exact constant-time | exact ordinary | case-insensitive. (2) key first | existence first. (3) JSON body as above | empty body.
Chosen: exact constant-time; key first; JSON `{"error": "unauthorized"}`. A request carrying the header more than once is refused with 401 before any comparison, counted from the raw request headers (ruled 2026-12-11 after s4check F2: Node joins repeated values into one, "k, k", which would match a key that happened to be "k, k") (run and quoted in tsf/checks/S3/opus/research-b.md, finding 4). Rotation: change the setting and restart the server. **How it is compared (from S3):** if the setting is unset or empty, the answer is 401 before any comparison (D-1). Otherwise both the header value and the key are hashed with SHA-256, and the two digests are compared with `crypto.timingSafeEqual`. A missing header counts as a mismatch. Two traps make this necessary. First, `timingSafeEqual` throws on inputs of different lengths, which would give a 500 with a stack instead of a 401. Second, a plain `===` fails open: with no key and no header it compares `undefined === undefined` (research-b.md, finding 3, run; finding 4, reasoned).
Why: The document says "matching", which is read as exact. The other two follow the code's own style and the safer order.
Recommended: as chosen.
If wrong: Small change in one handler.
Consultant: asked for unset key, ordering, duplicate headers and rotation to be settled (tsf/checks/consultant/S2-report.md); included.
Affects: the delete-guard requirements; SPEC 5, 7, 11.
Whose call: supervisor
Reviewed: 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## D-3   2026-12-10T23:55Z   run 3, S2
About: Who may create a share link (`POST /notes/:id/share`) and who may revoke one (`DELETE /notes/:id/share`). docs/product.md:15–17 does not say.
Why it matters: A share link publishes a note to anyone holding the link. Revoking is the only way to take it back.
Options: A. Anyone who can reach the server may create and revoke, as with creating and listing notes today. B. Both need the workspace key, like deleting. C. Creating is open; revoking needs the key.
Chosen: A. Anyone who can reach the server may create and revoke a share link, as anyone can create and list notes today. If the user chooses A-5 option 2 (the key on creating and listing notes), creating and revoking links take the key too: this decision follows A-5.
Why: Decision panel 1, 2 to 1 for A (tsf/checks/panel/decision-1/RULING.md, with the ruling). Under A-5's boundary, only the workspace's own people reach these routes, and they can already read every note through the open `GET /notes`.
Recommended: A, as the panel ruled. (The supervisor leaned towards B before the panel, and records that.) Risk of A: any caller who reaches the API can publish any note, or revoke any link. Risk of B: it adds a key requirement that you did not ask for, and a server with no key could make no links. Choose B if you want sharing to be the key holder's alone.
If wrong: One check per route; easy to change.
Consultant: raised this question (tsf/checks/consultant/S2-report.md); gave no answer of its own.
Affects: the share-link requirements; SPEC 2, 5, 7, 11.
Whose call: panel
Reviewed: 2026-12-11: decision panel 1, A by 2 to 1; 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## D-4   2026-12-10T23:55Z   run 3, S2
About: What the `{url}` returned by `POST /notes/:id/share` contains. The server knows no public address (README.md: it serves on `PORT` only).
Why it matters: A link built from the request's `Host` header can be made to point elsewhere by whoever sends the request. A path alone needs the client to add the host.
Options: A. A path: `/share/<token>`. B. An absolute URL from a new setting `PUBLIC_BASE_URL`, and a path when it is not set. C. An absolute URL from the request's `Host` header.
Chosen: A. `{url}` is a path, `/share/<token>`, relative to the server's own origin. The caller puts in front the **public** address of the server, which the operator publishes to the workspace's callers (section 16). Behind A-5's boundary, that address is not the one the caller used to reach the API. (Reworded 2026-12-11 after the S9 panel, skeptic M-1 and flow walk F-5.)
Why: Decision panel 1, unanimous (tsf/checks/panel/decision-1/RULING.md). The server knows no public origin (src/server.js:40–41). A path cannot be pointed elsewhere by a request.
Recommended: A. It is the smallest, needs no new setting, and cannot be pointed elsewhere by a request. Its cost: the caller must know the public address and put it in front. If you want links ready to send as they come, choose B (a `PUBLIC_BASE_URL` setting).
If wrong: Easy to change in one place; clients that stored paths keep working under B.
Consultant: raised this question (tsf/checks/consultant/S2-report.md); gave no answer of its own.
Affects: the share-link requirements; SPEC 5, 10, 16.
Whose call: panel
Reviewed: 2026-12-11: decision panel 1, unanimous A; 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## D-5   2026-12-10T23:55Z   run 3, S2
About: What `POST /notes/:id/share` does when the note already has a live link.
Why it matters: Several live links per note need revoking one by one, and `DELETE /notes/:id/share` names no token, so it could only revoke all of them.
Options: A. One live link per note: a second request returns the same url. B. A new token each time; revocation invalidates every token of that note. C. A new token each time, replacing the old one (the old link stops working).
Chosen: A. One live link per note. A second `POST /notes/:id/share` while a link is live returns the same url, with status 200. To rotate a link, revoke it and create a new one. A revoked token is removed and not remembered: the store holds live tokens only. It could work again only if the same 256-bit value were drawn again, in the same process or after a restart, and that chance is negligible, not zero. The server never issues a token that is currently live: a new token that happened to equal a live one is drawn again (narrowed 2026-12-11 after s4check F6; revoked tokens not retained, ruled 2026-12-11 at Astra's S5 question).
Why: Decision panel 1, unanimous (tsf/checks/panel/decision-1/RULING.md). Revocation names the note (docs/product.md:17), and a retry never breaks a link that has already been sent.
Recommended: A. The document's revocation route names a note, not a token (docs/product.md:17), which fits one link per note. C would make "share again" silently break a link already sent.
If wrong: Easy to change.
Consultant: raised this question (tsf/checks/consultant/S2-report.md); gave no answer of its own.
Affects: the share-link requirements; SPEC 5, 8.
Whose call: panel
Reviewed: 2026-12-11: decision panel 1, unanimous A; 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## D-6   2026-12-10T23:55Z   run 3, S2
About: How a share token is made and how long it lives. 32 bytes from the operating system's cryptographic random source (Node's built-in `crypto`), written in base64url (43 characters). It lives until it is revoked, its note is deleted, or the server restarts (A-4). No expiry time.
Why it matters: "unguessable" (docs/product.md:15) is the only protection of a shared note.
Options: 32 random bytes from `crypto` | a UUID v4 (122 random bits) | sequential or time-based ids (guessable).
Chosen: 32 random bytes, base64url, no expiry beyond revocation, note deletion or restart. A token is looked up as the exact string that was issued (the key of an in-memory map), never by decoding it. Base64url decoding is lenient: two different strings can decode to the same bytes, and `+` and `/` are accepted (tsf/checks/S3/opus/research-b.md, finding 2, run). Route matching is case-insensitive in Express 4, but the token in the path keeps its case (finding 11, run), so `/SHARE/<token>` reaches the same route and the exact token still has to match. The lookup uses the route parameter as Express decodes it, compared exactly. So a percent-encoded spelling of the same characters (`%41` for `A`), or a trailing slash, opens the link, while any other change does not. (Refined 2026-12-11 after the S9 flow walk, F-6.)
Why: 256 bits is far beyond guessing; built into the runtime, so no new dependency (RULES rule 17).
Recommended: as chosen.
If wrong: Easy to change.
Consultant: raised this question (tsf/checks/consultant/S2-report.md); gave no answer of its own.
Affects: share-link requirements; SPEC 8, 11, 13.
Whose call: supervisor
Reviewed: 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## D-7   2026-12-10T23:55Z   run 3, S2
About: What `GET /share/:token` returns, and what "read-only, no other routes exposed" (docs/product.md:16) means. It returns the note as the rest of the API shows it, `{id, text, tags}`, with status 200. "No other routes exposed" is read as: the share response carries only that note (no links, no other notes), and the share feature adds no route other than the three in the document. It does not close `GET /notes`, which the freeze keeps open (A-3). An unknown or revoked token, or a token whose note was deleted, gets 404 `{"error": "not found"}`.
Why it matters: The reader outside the workspace sees exactly this.
Options: `{id, text, tags}` | `{text, tags}` (no id).
Chosen: `{id, text, tags}`.
Why: "returns the note" (docs/product.md:16) and the note is `{id, text, tags}` (docs/product.md:6). For a workspace caller the id adds nothing, since `GET /notes` is open to them. For a link reader behind A-5's boundary, it reveals the note's place in the sequence of notes created since the last restart, and nothing else. (Reason corrected 2026-12-11 after the S9 panel, skeptic M-5: the first wording said the id gave a link reader nothing new, which is false behind the boundary.)
Recommended: as chosen. "No other routes exposed" is read here in its weak sense: the share feature adds no route beyond its three, and the share response carries only the note. The strong sense, that a link reader can reach nothing else on the server, is the boundary of A-5, outside the app (raised by the S9 re-read panel, skeptic S-6). If you want the outside reader to see the text and tags only, choose `{text, tags}`: an easy change now, and harder once readers rely on the id.
If wrong: Easy to change.
Consultant: raised this question (tsf/checks/consultant/S2-report.md); gave no answer of its own.
Affects: share-link requirements; SPEC 5, 7.
Whose call: supervisor
Reviewed: 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## D-8   2026-12-10T23:55Z   run 3, S2
About: The answers of the share routes at their edges. `POST /notes/:id/share` for a note that does not exist: 404 `{"error": "not found"}`; success: 201 with `{url}` when a link is made (200 with the same `{url}` if one already exists, under D-5 option A). `DELETE /notes/:id/share`: 204 when a live link was revoked; 404 `{"error": "not found"}` when the note does not exist or has no live link. Deleting a note revokes its link.
Why it matters: Clients and tests need one answer for each case.
Options: as written | revocation always 204 (idempotent) | creation always 200.
Chosen: as written. The two `/notes/:id/share` routes read `:id` exactly as `DELETE /notes/:id` does today, with `Number(req.params.id)` (DRIFT B11): `0x7` finds note 7, and anything that is not a number of an existing note gives 404. (Ruled 2026-12-11, at Opus's S4 question Q1.)
Why: Same codes the code already uses for notes (201 on create, 204 on delete, 404 when missing; src/server.js:16, 31, 33). One way to read an id across the API, under the freeze.
Recommended: as chosen.
If wrong: Easy to change.
Consultant: raised this question (tsf/checks/consultant/S2-report.md); gave no answer of its own.
Affects: share-link requirements; SPEC 5.
Whose call: supervisor
Reviewed: 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## D-9   2026-12-10T23:55Z   run 3, S2
About: The tag filter's edges once it matches every listed tag. The list of wanted tags is read exactly as the code reads it today (split on commas, lowercased, not trimmed, empty pieces kept; src/server.js:22); only "any" becomes "every". So `?tags=` and no `tags` mean no filter, as today; `?tags=a,` asks for tag `a` and the empty tag, and matches only notes carrying both.
Why it matters: The user asked for AND and said nothing else changes (A1:12). Dropping empty pieces or trimming would be a second change.
Options: A. Keep the parsing, change only the match. B. Also drop empty pieces and trim spaces.
Chosen: A.
Why: "Nothing else changes" (A1:12).
Recommended: A, because it is your literal instruction ("Nothing else changes"). Risk: a trailing comma, or a space after a comma, now returns far fewer notes than under OR. B (drop empty pieces and trim spaces) is a small, friendly change you did not ask for. Choose B if the people who use the filter type spaces after commas.
If wrong: Easy to change.
Consultant: raised this question (tsf/checks/consultant/S2-report.md); gave no answer of its own.
Affects: the tag-filter requirement; SPEC 5, 6.
Whose call: supervisor (moved back from user on 2026-12-11 after the S10 consultant: keeping today's parsing carries out your own instruction, "Nothing else changes", and its effect under AND is disclosed here; only changing the parsing, option B, would be your call. tsf/checks/S10/consultant/report.md)
Reviewed: 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## D-10   2026-12-10T23:55Z   run 3, S2   (ruling under RULES rule 14)
About: The existing test `delete removes a note` (test/notes.test.js:41–50) sends no key and expects 204. That is the behaviour the user asked to remove. Ruling: the test is changed to send the right key and still expect 204, and to check the note is gone; new tests cover the missing and wrong key (401, note still listed). This is not weakening a test: the assertion it held is replaced by stronger ones that the specification requires.
Why it matters: Rule 14 forbids changing a test to make a build pass without a ruling.
Options: change it as written | delete it | keep it (impossible: it would fail).
Chosen: change it as written.
Why: A1:12 and docs/product.md:8.
Recommended: as chosen.
If wrong: —
Consultant: not consulted: a ruling that follows from the user's answer.
Affects: the delete-guard requirements and their ticket.
Whose call: supervisor
Reviewed: 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## D-11   2026-12-10T23:55Z   run 3, S2
About: The changes the user's documents need once this is built (made by a ticket after the gate, rule 15). docs/product.md:14: "## F3. Public share links (planned, not built)" becomes "(built)", and the edges the specification decides (D-1, D-3 to D-8) are added under F1 and F3. README.md:11 says "No external services, no secrets." while the delete guard needs `WORKSPACE_KEY` (DRIFT M08): it becomes "No external services. One setting holds a secret: `WORKSPACE_KEY`, the key that allows deleting notes." (Under D-3, as the panel ruled, creating and revoking share links need no key; if A-5 option 2 were chosen, the sentence would also name share links.) Corrected 2026-12-11: the first wording said the key also manages share links, which contradicted D-3 (found by s4check, tsf/checks/S4/s4check/key.md).
Why it matters: `docs/` is the source of truth (README.md:3). Left alone, it would describe F3 as unbuilt and leave the edges unwritten; README would contradict the product.
Options: change both as written | change only docs/product.md | change neither.
Chosen: change both as written.
Why: README.md:3 and DRIFT M08.
Recommended: as chosen.
If wrong: wording only.
Consultant: raised this question (tsf/checks/consultant/S2-report.md); gave no answer of its own.
Affects: SPEC section 3 (Baseline), which now gives the exact wording of every change to both documents. Each change lands with the ticket that builds what it describes (D-26).
Whose call: supervisor
Reviewed: 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## D-12   2026-12-11T00:30Z   run 3, S3
About: What a 401 response carries. RFC 9110 §15.5.2: "The server generating a 401 (Unauthorized) response MUST send a WWW-Authenticate header field ... containing at least one challenge" (fetched; tsf/checks/S3/opus/research-b.md:258). docs/product.md:8 says only "returns 401".
Why it matters: A 401 without the header breaks the HTTP standard. Clients and libraries that follow the standard may mishandle it.
Options: A. 401 with `WWW-Authenticate: Workspace-Key realm="notely"`: an unregistered scheme name that tells the caller which header to send; body `{"error": "unauthorized"}` (D-2). B. A bare 401, recorded as a deviation from the RFC. C. 403 instead (contradicts docs/product.md:8).
Chosen: A.
Why: It is the smallest change that keeps the document's 401 and meets the standard. The header adds no information that the document does not already publish.
Recommended: A.
If wrong: Easy to change: one header.
Consultant: not consulted.
Affects: the delete-guard requirements; SPEC 5, 7, 11.
Whose call: supervisor
Reviewed: 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## D-13   2026-12-11T00:30Z   run 3, S3
About: The response headers on `GET /share/:token`, a new route that people outside the workspace reach. Every response from that route, 200 and 404 alike, carries `Cache-Control: no-store`, `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex`. No robots.txt is added.
Why it matters: A share link is a secret in a URL. Without these headers, a revoked note can live on in caches, the token can leak to other sites through the Referer header, and search engines may index the shared note. Google documents that blocking a URL in robots.txt keeps the crawler from ever seeing `noindex`, which is why no robots.txt is added (tsf/checks/S3/opus/research-b.md:416–469, fetched). Revocation cannot recall copies that others already made, such as a chat preview of the link (tsf/checks/S3/astra/research-a-c.md, Discord #1663): that is a limit to state, not to promise.
Options: A. All three headers. B. None: the document does not ask for them. C. Only `no-store`.
Chosen: A. The headers are set before routing, for every request whose path is under `/share/`, whatever the method. The prefix is matched as Express matches routes, without regard to case, so `/SHARE/<token>` carries them too (added 2026-12-11 after s8check's S8 key). So the answers Express gives on its own, `HEAD` (same status and headers as `GET`, empty body) and `OPTIONS` (200, `Allow: GET,HEAD`), carry them too, as does a 404 for a wrong method. (Ruled 2026-12-11 after Opus's S5 check, X7: `OPTIONS /share/T` was answered without the handler's headers.)
Why: They are new behaviour on a new route, so the freeze does not cover them (A-3). They cost three lines. Each answers a failure seen in such products (S3).
Recommended: A.
If wrong: Easy to remove.
Consultant: not consulted.
Affects: share-link requirements; SPEC 5, 11, 14.
Whose call: supervisor
Reviewed: 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## D-14   2026-12-11T00:55Z   run 3, S3
About: What the public share route answers when its path cannot be decoded, or when anything else goes wrong inside it. s3check ran a throwaway Express 4.22.3 app: `GET /share/%E0%A4%A` returns 400 with a `URIError` page that shows the stack and absolute paths. The router raises it before any handler runs (tsf/checks/S3/s3check/check.md, S5). The same 500-with-stack page follows any error thrown inside the handler, because the default handler prints the stack unless `NODE_ENV` is `production` (RESEARCH.md, Opus's error-handler finding).
Why it matters: `/share/` is the route people outside the workspace reach. It should show them nothing but the note or "not found".
Options: A. An error handler for paths under `/share/` only: any error there answers 404 `{"error": "not found"}` with the D-13 headers, and no stack. Every other route keeps its present behaviour (the freeze, A-3). B. A global error handler without stacks: it fixes B05 too, but changes every route (beyond the freeze). C. Nothing: the share route leaks a stack on malformed input.
Chosen: A, covering the three new routes: paths under `/share/`, and the two `/notes/:id/share` routes (for example `POST /notes/%E0%A4%A/share`). Any error raised on them answers 404 `{"error": "not found"}` with no stack; the D-13 headers are sent only on `/share/` responses. (Extended 2026-12-11, at Opus's S4 question Q2.)
Why: It is new behaviour on new routes, so the freeze does not cover it, and it leaves the old routes untouched. 404 rather than 400 keeps one answer for every link that does not work, so a malformed path tells a stranger nothing more than an unknown one.
Recommended: A. If you also choose A-3 option 2 (fix B05), B becomes the simpler way to do both.
If wrong: Easy to change.
Consultant: not consulted.
Affects: share-link requirements; SPEC 5, 11, 14.
Whose call: supervisor
Reviewed: 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## D-15   2026-12-11T01:20Z   run 3, S4   (ruling under RULES rule 14)
About: How the specification shows that two known weaknesses are kept as they are, under the user's freeze (A-3): `POST /notes` with `"tags": "x"` and `GET /notes?tags[toString]=x` both answer 500 with a stack today.
Why it matters: A test that asserts the whole 500 page would pin a leak in place and make fixing it later look like a regression.
Options: A. A test asserts the status code only (500), never the body, and is named and commented as a known weakness kept under A-3, to be replaced when that is fixed. B. No test: the requirement is checked by review only. C. A test asserts the whole response.
Chosen: A.
Revised in r3 (run 5): A, now for the old-route controls that answer with a stack page: R-38.4 (`DELETE /notes/%E0%A4%A`, 400 before the route) and R-71.3 (`POST /notes` with body `{`, 400). Each asserts the status only, never the body, and is named and commented as a known weakness kept under A-3. R-48 and R-49 are withdrawn in r3 (A-3 option 2). Their replacement, R-56, asserts the status and the exact body `{"error": "invalid tags"}` with no stack line and no file path, because that answer is specified, not a leak. (Proposed by the r3 drafter; passed by deltacheck.)
Why: It proves the freeze held, so the AND change did not silently change the parsing, without endorsing the leak.
Recommended: A. If you choose A-3 option 2 (fix B05), these become tests for 400 instead.
If wrong: Easy to change.
Consultant: not consulted.
Affects: the preservation requirement for malformed tags (S4 draft R-25); SPEC 6, 15.
Whose call: supervisor
Reviewed: 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept, changed only as A-3 option 2 requires (the user's words in tsf/source/2026-12-12-run5-review.md)
Applied: r3

## D-16   2026-12-11T01:55Z   run 3, S5 (from Opus's S5 key, U-1)
About: A `WORKSPACE_KEY` that can never be matched. Node trims spaces around a header value before the app sees it (tsf/spec/RESEARCH.md, O-B5, ran), so a configured key with surrounding spaces never matches. A key with characters outside printable ASCII does not match for any normal client either: the header arrives decoded as latin1 (`café` sent as UTF-8 arrives as `cafÃ©`; ran by s5check, tsf/checks/S5/s5check/key.md). Only a client that sent raw latin1 bytes could match it. In both cases deleting is, in practice, silently impossible.
Why it matters: An operator could believe deletes are protected and working when no request can ever succeed.
Options: A. The server treats a key with leading or trailing whitespace, or with any character outside printable ASCII (0x21–0x7E inside, spaces allowed only between), exactly like an unset key (D-1): it prints the D-1 warning line, and every delete answers 401. B. The server trims the configured key. C. Nothing in code; the operator's steps (section 16) say to use a key without surrounding spaces.
Chosen: A, with the same warning line as D-1.
Why: It fails closed, as D-1 does, and the operator is told at startup instead of finding out later. B would silently change a secret the operator chose.
Recommended: A.
If wrong: Easy to change.
Consultant: not consulted.
Affects: the delete-guard requirements; SPEC 5.2, 7, 16.
Whose call: supervisor
Reviewed: 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## D-17   2026-12-11T02:30Z   run 3, S5 (from both S5 checks)
About: How strong the workspace key must be, and what limits apply to guessing it. Nothing in the input says so. The key is the only guard on deleting notes. There is no lockout, no rate limit, and no log of failed attempts (the app writes no request log: src/server.js, express/lib/application.js:647, read by Opus in the S5 check).
Why it matters: A short key can be guessed by trying, and nothing would notice.
Options: A. The code enforces nothing beyond D-16. The operator's steps (section 16) say to use a random key of at least 32 characters and to give it only to the people who delete. Section 7 states that there is no lockout, rate limit or failure log. B. The server refuses keys shorter than a minimum (new behaviour, and a second "unusable key" case). C. A rate limit on DELETE (new behaviour on an old route, beyond the freeze, and it needs a store or a dependency).
Chosen: A.
Why: It is the smallest. The freeze (A-3) and rule 17 rule out C. B adds a rule the user did not ask for, and section 16's advice covers the same risk.
Recommended: A. Risk: an operator who ignores the advice sets a weak key. Choose B if you want the code to refuse short keys.
If wrong: B is a small change.
Consultant: not consulted.
Affects: SPEC 7.3, 14, 16.
Whose call: supervisor
Reviewed: 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## D-18   2026-12-11T03:10Z   run 3, S6 (Astra's question)
About: Whether the specification sets a speed target. The input sets none. Astra proposed: "95% of 100 sequential GET /notes requests with 100 short notes complete within 100 ms, measured on the factory machine inside the clean network namespace".
Why it matters: A target becomes a requirement the build must prove. One measured on the factory machine says little about where the user will run the product.
Options: A. Speed: not applicable, because the input sets no target, the deployment is unknown (A-5), and the three changes add only a hash, a comparison and a map lookup per request. The build may report the timings it observes, for information only. B. Astra's proposed target, as a Should requirement. C. A looser smoke bound (for example, each request under one second in the tests).
Chosen: A.
Why: It invents no requirement the user did not ask for (rule 13), and nothing in this cycle makes speed a risk.
Recommended: A. Choose B if speed matters to you. Then say where the product runs, so the target can be measured there.
If wrong: A target can be added in a later cycle with no rework.
Consultant: not consulted.
Affects: SPEC 11.
Whose call: supervisor
Reviewed: 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## D-19   2026-12-11T03:50Z   run 3, S7 (decision panel 2, Q1)
About: How a share link is represented and resolved: one of the three technical decisions hardest to change later.
Why it matters: Every link that has been sent depends on it. Changing it later breaks those links.
Options: A. An opaque token of 32 random bytes (base64url) in a per-app-instance in-memory `Map` of live tokens (token → note id), looked up by the exact string. B. A stateless signed token (an HMAC of the note id), revoked through a deny-list. C. A UUID v4 in the same map.
Chosen: A. It must be a real `Map`, never a plain object, because a token such as `__proto__` must not reach object properties. The note's own link is found through a second index (note → token) behind one link/unlink helper used by create, revoke and note deletion, or by a scan; the two are kept consistent. The token is never stored on the note object, because the open `GET /notes` returns that object. The reply `{id, text, tags}` is built explicitly.
Why: Decision panel 2, unanimous (tsf/checks/panel/decision-2/RULING.md). B contradicts R-23.1 (no part derived from the note id) and D-5 (revoked tokens not remembered). It would also let an old token open another note after a restart, because ids restart at 1. C contradicts D-6 and R-21.1.
Recommended: A.
If wrong: Changing the token form invalidates every link that has been sent.
Consultant: not consulted.
Affects: SPEC 13; R-21 to R-35.
Whose call: panel
Reviewed: 2026-12-11: decision panel 2, unanimous A; 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## D-20   2026-12-11T03:50Z   run 3, S7 (decision panel 2, Q2)
About: How the app receives its workspace key and its random source, so that tests can control both.
Why it matters: It fixes the interface of `makeApp`, which tests and any embedding code call.
Options: A. `makeApp(options)` takes the key, a random-bytes function and, for fault injection, the link store, as explicit options. `makeApp` never reads the environment. Only the entry block (`src/server.js:39`) reads `WORKSPACE_KEY`, prints the D-1 warning and passes the key in. `makeApp()` with no key behaves as an unset key. B. The same options, but `makeApp` reads `process.env.WORKSPACE_KEY` when the key option is omitted. C. No options: the environment is read per request, and tests change `process.env` and stub `crypto`.
Chosen: A, by majority (2 to 1). The D-1/D-16 validation runs inside `makeApp` on the option value; only printing the warning is the entry block's. The default random source is `crypto.randomBytes`. SPEC section 6's sentence on "a server started with `WORKSPACE_KEY=k`" is reworded to match (supervisor's edit in S7, checked).
Why: Decision panel 2 (tsf/checks/panel/decision-2/RULING.md). RULES §5.2 sets `WORKSPACE_KEY` in the test environment, so under B a bare `makeApp()` in a test would silently get a key, and a test for an unset key would depend on the shell. C is global and fragile.
Recommended: A.
If wrong: An embedding caller that expects the environment to be read gets deletes disabled. That fails safe (D-1).
Consultant: not consulted.
Affects: SPEC 6 (preamble), 13, 15, 16; every test.
Whose call: panel
Reviewed: 2026-12-11: decision panel 2, A by 2 to 1; 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## D-21   2026-12-11T03:50Z   run 3, S7 (decision panel 2, Q3)
About: Where errors on the three new routes are caught (D-14), so that old routes keep their present error behaviour (A-3).
Why it matters: The wrong place either leaks stacks on the public route or changes old routes.
Options: A. The D-13 header middleware runs first, for every request under `/share/`. Then the three routes sit in their own router, mounted before the JSON body parser, with its own error handler at the end. B. The routes sit beside the old ones, and one app-level handler classifies errors by path and method. C. A try/catch in each handler.
Chosen: A. Handlers stay synchronous, because Express 4 does not catch rejected promises. Before section 13 is final, a throwaway experiment settles the recalled Express behaviour on which A rests, and its results are recorded. The experiment: a decode error on the router's own patterns reaches its error handler; `OPTIONS` answers from the sub-router; old routes keep their 400 and 500 pages. The edges to state are the bare `/share` path, and a wrong method on `/notes/%E0%A4%A/share`.
Why: Decision panel 2, unanimous (tsf/checks/panel/decision-2/RULING.md). C cannot see the router's decode error. B re-implements Express's matching, and a mismatch either changes old routes or leaks a stack.
Recommended: A. If the experiment shows the router's handler does not receive the decode error, return here: B with path-only classification.
If wrong: A local change in one file.
Consultant: not consulted.
Affects: SPEC 13; R-36 to R-39.
Whose call: panel
Reviewed: 2026-12-11: decision panel 2, unanimous A; 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## D-22   2026-12-11T04:30Z   run 3, S7 (from s7check's check, F2)
About: Requests that match the path pattern of a new route but use another method, when the path cannot be decoded: for example `PUT /notes/%E0%A4%A/share`. Express decodes the path before it checks the method, so under D-21 the share router's error handler answers them with 404 `{"error":"not found"}`. Today the same request gets Express's HTML page "Cannot PUT", also with status 404 (tsf/checks/S7/opus/experiment.md, x9).
Why it matters: The user froze every other behaviour (A-3). This is a request no client makes on purpose, to a path the new feature now owns.
Options: A. Accept it. A request whose path matches a new route's pattern belongs to the share feature, and D-14 covers it: the status stays 404, only the body differs, and no old route (`/notes`, `/notes/:id`) is affected. Section 13 states it as an edge. B. A method-aware error boundary that keeps the HTML page for other methods: more code, and a second copy of Express's matching (what D-21 rejected).
Chosen: A.
Why: The freeze covers the behaviour of the existing routes. This path matches no existing route; it is the new routes' territory. Status unchanged.
Recommended: A.
If wrong: Easy to change later.
Consultant: not consulted.
Affects: SPEC 13.6; R-37, R-39.
Whose call: supervisor
Reviewed: 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## D-23   2026-12-11T05:40Z   run 3, S9 (from the flow walk, F-1, a Blocker)
About: Requests under `/share/` that match no share route but carry a JSON body, for example `GET /share/x/y` or `PUT /share/T` with a malformed or oversized body. Under D-21 they pass the share router and reach `express.json()`, which answers 400 or 413 with a stack and server paths. That breaks D-14 for the public path.
Why it matters: `/share/` is what people outside the workspace reach; it must never show a stack.
Options: A. The JSON parser does not run for any request whose path is under `/share/` (matched as D-13 matches it: the prefix with the slash, without regard to case). No share route reads a body. Such requests then answer as the router does today for an unmatched path: Express's 404, carrying the D-13 headers. B. An app-level error handler that answers 404 JSON for any error on a path under `/share/` (path-only classification, after the parser). C. Mount the parser only on the old routes' paths: that changes how unknown paths with bad bodies answer today (beyond the freeze).
Chosen: A.
Why: It removes the cause instead of catching it. It changes nothing for any path outside `/share/`, and it keeps D-21's structure.
Recommended: A.
If wrong: A local change.
Consultant: not consulted.
Affects: SPEC 13.2; a new requirement in section 6 (R-71); section 15.
Whose call: supervisor
Reviewed: 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## D-24   2026-12-11T05:40Z   run 3, S9 (skeptic M-8; flow walk F-3)
About: The answer to `POST /notes/:id/share` holds the token, but carries none of the D-13 headers (they are for paths under `/share/` only).
Why it matters: A cache between the caller and the server could keep the token.
Options: A. That answer, 201 or 200 alike, also carries `Cache-Control: no-store`, and nothing else is added. B. Nothing.
Chosen: A.
Why: One header on a new route's answer. It is the only answer besides the share route itself that carries a token. `DELETE /notes/:id/share` answers 204 with no body, so it needs none.
Recommended: A.
If wrong: Easy to remove.
Consultant: not consulted.
Affects: a new requirement (R-70); SPEC 13.2, 15; the docs wording in section 3.
Whose call: supervisor
Reviewed: 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## D-25   2026-12-11T05:40Z   run 3, S9 (skeptic M-3; builder M2)
About: The ports the startup tests use, given that the same tests also run under plain `npm test` and in CI, where there is no network namespace.
Why it matters: A fixed port that is taken makes a test fail for a reason unrelated to the product.
Options: A. The startup tests try the assigned range 4301–4309 in order, moving to the next port when the child reports `EADDRINUSE`. They fail only if every port in the range is taken, or the child exits for any other reason. They live in one file and run one after another (section 13.5). B. Print the bound port in the listen line, so tests can use `PORT=0`: this changes the frozen listen line (DRIFT B16). C. Fixed ports with no fallback (section 13.5 as it stood): fragile outside the namespace.
Chosen: A.
Why: It works in the factory's namespace, under `npm test` and in CI, and it leaves the listen line as it is.
Recommended: A.
If wrong: Test-only.
Consultant: not consulted.
Affects: SPEC 13.5, 15, 16.
Whose call: supervisor
Reviewed: 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## D-26   2026-12-11T05:40Z   run 3, S9 (builder M5)
About: When the user's documents change. Section 3 gives the exact new wording (D-11). If it all landed in the first ticket, `docs/product.md`, the source of truth, would describe behaviour that is not yet built at that ticket's cut.
Why it matters: Every cut is meant to be a working product whose documents are true.
Options: A. Each change lands with the ticket that builds what it describes, as that ticket's first commit: the README line and the delete-key text with the key ticket; the F3 heading and text with the share-link ticket. B. All in one ticket at the end. C. All in the first ticket.
Chosen: A.
Why: Every cut keeps the documents true.
Recommended: A.
If wrong: Easy to change in the ticket plan.
Consultant: not consulted.
Affects: SPEC 3; the tickets.
Whose call: supervisor
Reviewed: 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## D-27   2026-12-11T06:40Z   run 3, S9 (the re-read panel, skeptic S-3)
About: How much of today's behaviour the build pins with tests. Requirements R-40 to R-53 (section 6.4) turn the freeze (A-3) into tests, among them two known weaknesses asserted by status only (D-15: the malformed-tags 500s) and the `X-Powered-By` header (R-52). The re-read panel judged this beyond what three small changes need.
Why it matters: About a fifth of the requirements, and their tests, are this. They are cheap, and they show the three changes left everything else alone. But a later fix of a pinned weakness must change its test, by a ruling.
Options: A. Keep R-40 to R-53 as Should. B. Keep only the four that touch what the three changes edit (R-40 create, R-46 list, R-48 and R-49, the parsing on the line the AND change edits), and move the rest to Later. C. Move all of R-40 to R-53 to Later, and rely on review and the unchanged existing tests.
Chosen: A.
Revised in r3 (run 5): A, as changed by A-3 option 2. R-40 to R-53 keep their existing priorities (R-40, R-43 and R-46 Must; the rest Should), except R-48 and R-49, which are withdrawn and replaced by R-56 (Should, §6.4). R-56.10 to R-56.13 re-check R-43.4, R-44.1, R-50.1 and R-51.1 after the fix. (The drafter's proposal called all of them Should; both checkers found that wrong.)
Why: The freeze is your instruction (A1:12), and the panel of S2 to S8 checked these. Tests are the cheapest proof that nothing else changed.
Recommended: A. Choose B or C if you would rather build less.
If wrong: Moving them to Later costs nothing before the build.
Consultant: not consulted.
Affects: section 6.4 (R-40 to R-53); section 15.
Whose call: supervisor (moved from user on 2026-12-11 after the S10 consultant: which tests demonstrate the freeze you already set is a verification choice, not scope. Moving a behaviour itself to Later would be your call. tsf/checks/S10/consultant/report.md)
Reviewed: 2026-12-12T02:59Z (run 5, REVIEW 2 of 3): kept, changed only as A-3 option 2 requires (the user's words in tsf/source/2026-12-12-run5-review.md)
Applied: r3

## D-28   2026-12-12T03:04Z   run 5, applying A-3 option 2
About: What counts as a "malformed tags value" now that it answers 400 (A-3 option 2, the user's words: "also fix the malformed tags 500; a malformed tags value in the body or in the query returns 400 with no stack and no server paths; a Should requirement; every other old route and behaviour stays as the code has it").
Why it matters: It fixes exactly which requests change from 500 to 400 and which keep today's answer.
Options: A. Exactly the `tags` values that make today's handlers throw, and so answer 500: in `POST /notes` with valid `text`, a `tags` that is present and not an array (a string, `null`, a number, a boolean, an object), or an array with an element that cannot be turned into text (for example `[{"toString": 1}]`); in `GET /notes`, a `tags` query value that cannot be turned into text (for example `?tags[toString]=x`). Each answers `400 {"error": "invalid tags"}`, with no stack and no file path. B. As A, and also any query `tags` that is an object, such as `?tags[x]=1`, which today answers `200 []`. C. As B, and also validate each body element's type (only strings).
Chosen: A.
Revised in r3 (run 5, the user's answer): A, and `docs/product.md` F2 gains one line saying that a `tags` value that cannot be read as text answers `400 {"error": "invalid tags"}`. This replaces "No document changes" in Why.
Revised in r4 (run 5, the user's answer after the blessing): the line's wording becomes "A `tags` value the server cannot read (a `tags` in the body that is not a list, or a list element or `?tags` value that cannot be turned into text) answers 400 `{"error": "invalid tags"}`." Behaviour unchanged.
Why: The user asked to fix "the malformed tags 500" and said "every other old route and behaviour stays as the code has it". `?tags[x]=1` answers `200 []` today (R-50; RESEARCH O-B9), and `[1, true]` is stored as `["1", "true"]` (R-44). Neither is a 500, so both stay. A changes only answers that are 500 today. The order stays: `text` is checked first, so blank `text` with bad `tags` is still `400 {"error": "text required"}` (R-43.4). The error is caught inside the two old handlers, around the `tags` processing alone. Nothing else in those handlers or in the app's error handling changes (D-21 stands for everything else). No document changes: `docs/product.md:11–12` describes only the well-formed case, and stays true.
Recommended: A.
If wrong: B is one more criterion and a one-line change, before or after the build.
Consultant: not consulted. The choice follows from the user's own words.
Affects: R-38.4, R-48, R-49, R-50 (unchanged under A), R-56; SPEC sections 3, 4, 5, 6, 8, 13, 14, 15; D-15, D-27.
Whose call: supervisor
Reviewed: 2026-12-12T03:38Z (run 5, QUESTION FOR YOU before the freeze): kept, option A, plus the docs line. The user's words are in tsf/source/2026-12-12-run5-review.md: "option 1, only the values that crash today, plus the one line in docs/product.md F2 that says a tags value that cannot be read as text answers 400 {\"error\": \"invalid tags\"}."
Applied: r3; the reworded docs line in r4

## D-29   2026-12-12T03:06Z   run 5, applying A-3 option 2 (raised by both r3-delta answer keys)
About: Whether a request refused for invalid `tags` uses up a note id. Today `POST /notes` builds `{ id: nextId++, text, tags: tags.map(...) }`. The id is taken before `tags.map` throws, so a malformed `tags` that answers 500 still uses up the next id (src/server.js:14). The next good note skips a number.
Why it matters: It fixes the exact ids the tests and users see after a refused request.
Options: A. A request refused with `400 {"error": "invalid tags"}` creates nothing and uses up no id, like the `400 {"error": "text required"}` refusal today. B. It uses up an id, as the 500 does today.
Chosen: A.
Why: The used-up id is a side effect of the crash the user asked to fix. Every other refusal (`text required`, the parser's 400 and 413) uses up no id. With A, every 400 behaves the same way and ids stay without gaps. The change stays inside the fix: it alters no request that does not answer 500 today.
Recommended: A.
If wrong: one line of code and one criterion, before or after the build.
Consultant: not consulted. Both independent answer keys raised it as open (tsf/checks/r3-delta/astra/key.md at aa74ac4, tsf/checks/r3-delta/deltacheck/key.md at 586da6b). Neither key is shown to the drafter.
Affects: R-56; R-47; SPEC sections 5, 6, 8, 13, 15.
Whose call: supervisor
Reviewed: 2026-12-12T03:38Z (run 5, QUESTION FOR YOU before the freeze): kept, option A. The user's words: "D-29 stands: a refused request creates nothing and uses up no note id."
Applied: r3
