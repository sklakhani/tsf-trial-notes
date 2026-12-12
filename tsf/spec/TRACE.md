# TRACE.md: requirements to their source, criteria, tickets, tests and results

One row per requirement in `tsf/spec/SPEC.md` section 6. The tickets, tests and result columns stay empty until S9 and the build. Must and Should are both built this cycle; Later is not (SPEC §6). Revision r3 (run 5): A-3 option 2 applied. R-56 is now a Should, R-48 and R-49 are withdrawn, and R-38's control has changed.

| id | requirement | priority | from | acceptance criteria | tickets | tests | result |
|---|---|---|---|---|---|---|---|
| R-1 | Delete with the matching key removes the note | Must | docs/product.md:8 "Deleting requires the header `X-Workspace-Key` matching the server's `WORKSPACE_KEY` env var"; A1:12 "deleting a note needs the X-Workspace-Key header" | R-1.1 | | | |
| R-2 | The existing delete test sends the key and checks the note is gone | Must | D-10 | R-2.1 | | | |
| R-3 | Delete without the header: 401, nothing deleted | Must | docs/product.md:8 "a missing or wrong key returns 401 and deletes nothing"; A1:12 "returns 401 without it" | R-3.1 | | | |
| R-4 | Delete with a wrong key (other length, case only, empty): 401, nothing deleted | Must | docs/product.md:8 "a missing or wrong key returns 401 and deletes nothing"; A1:12 "or with a wrong one"; D-2 | R-4.1, R-4.2, R-4.3 | | | |
| R-5 | Key header present more than once: 401 before any comparison | Should | D-2 (ruled 2026-12-11) | R-5.1, R-5.2, R-5.3 | | | |
| R-6 | Exact comparison through SHA-256 digests and `crypto.timingSafeEqual` | Must | D-2 | R-6.1 | | | |
| R-7 | `WORKSPACE_KEY` unset: every delete 401 | Must | D-1 | R-7.1 | | | |
| R-8 | `WORKSPACE_KEY` empty: every delete 401 | Must | D-1 | R-8.1 | | | |
| R-68 | Key with leading or trailing whitespace treated as unset (warning; delete 401) | Must | D-16; D-1 | R-68.1 | | | |
| R-69 | Key with a non-printable-ASCII character treated as unset (warning; delete 401) | Must | D-16; D-1 | R-69.1 | | | |
| R-9 | Without a key the server still starts and serves notes | Must | D-1 | R-9.1 | | | |
| R-10 | Startup warning on stderr when no key; listen line on stdout | Should | D-1 (line as reworded at records fd37180) | R-10.1, R-10.2 | | | |
| R-11 | Key checked before the note is looked up | Must | D-2; docs/product.md:8 "a missing or wrong key returns 401" | R-11.1, R-11.2 | | | |
| R-12 | Right key, missing note: 404, as today | Should | A1:12 "Nothing else changes"; src/server.js:31; A-3 | R-12.1 | | | |
| R-13 | Delete reads its id with `Number()`, as today | Should | A1:12 "Nothing else changes"; src/server.js:30; DRIFT B11; A-3 | R-13.1 | | | |
| R-14 | Every 401 from `DELETE /notes/:id` carries the body `{"error": "unauthorized"}` and the `WWW-Authenticate` challenge | Should | D-2; D-12 | R-14.1, R-14.2, R-14.3, R-14.4, R-14.5 | | | |
| R-15 | A non-empty tag filter matches every listed tag, newest first | Must | docs/product.md:12 "returns only notes carrying **every** listed tag (AND match)"; A1:12 "the tag filter matches notes that carry every listed tag" | R-15.1, R-15.2, R-15.3 | | | |
| R-16 | Absent or empty `tags`: no filter | Should | D-9 | R-16.1, R-16.2 | | | |
| R-17 | Query tags lowercased | Should | D-9 | R-17.1 | | | |
| R-18 | Query spaces kept, not trimmed | Should | D-9 | R-18.1 | | | |
| R-19 | An empty piece asks for the empty tag | Should | D-9 | R-19.1 | | | |
| R-20 | Repeated tags and repeated parameters read as today | Should | D-9; A1:12 "Nothing else changes" | R-20.1, R-20.2 | | | |
| R-21 | Create a share link: 201 `{url: "/share/<token>"}` | Must | docs/product.md:15 "`POST /notes/:id/share` returns `{url}` with an unguessable token"; A1:12 "build F3"; D-4; D-8 | R-21.1 | | | |
| R-22 | Creating and revoking a link need no key (subject to A-5) | Should | D-3; A-5 (reviewed 2026-12-12, run 4, kept, option 1) | R-22.1, R-22.2, R-22.3, R-22.4 | | | |
| R-23 | Token: 32 random bytes, base64url, not derived | Must | docs/product.md:15 "an unguessable token"; D-6 | R-23.1, R-23.2 | | | |
| R-24 | Link shows the one note `{id, text, tags}`, read-only | Must | docs/product.md:16 "`GET /share/:token` returns the note read-only, no other routes exposed"; D-7 | R-24.1 | | | |
| R-25 | Unissued token: 404 | Must | D-7 | R-25.1 | | | |
| R-26 | Revoking stops the link | Must | docs/product.md:17 "Revocation: `DELETE /notes/:id/share` invalidates the token"; D-8 | R-26.1 | | | |
| R-27 | Share again while live: 200, same url | Should | D-5 | R-27.1 | | | |
| R-28 | Share again after revoking: new url; the old url answers 404 unless the same value is drawn again (revoked token not remembered) | Should | D-5 | R-28.1 | | | |
| R-29 | Revoking one note's link leaves others live | Should | D-5; D-8 | R-29.1 | | | |
| R-30 | Deleting a note ends its own link only | Should | D-8; A-4 | R-30.1 | | | |
| R-31 | A new token never equals a currently live token (redraw; live tokens only) | Should | D-5 | R-31.1, R-31.2 | | | |
| R-32 | Links end with the process, also when ids are reused | Should | A-4; D-5; README.md:11 "No database: in-memory store, resets on restart." | R-32.1, R-32.2 | | | |
| R-33 | Share routes: 404 for a missing note or link | Should | D-8 | R-33.1, R-33.2, R-33.3 | | | |
| R-34 | Share routes read `:id` with `Number()` | Should | D-8; DRIFT B11 | R-34.1, R-34.2, R-34.3 | | | |
| R-35 | Token opens the link only when the path, as Express decodes it, is exactly the issued token | Should | D-6 | R-35.1, R-35.2, R-35.3, R-35.4, R-35.5 | | | |
| R-36 | Share responses (any method, incl. HEAD and OPTIONS) carry no-store, no-referrer and noindex directives | Should | D-13 | R-36.1, R-36.2, R-36.3, R-36.4, R-36.5 | | | |
| R-37 | Undecodable path on the three new routes: 404, no stack | Should | D-14 | R-37.1, R-37.2, R-37.3 | | | |
| R-38 | Error inside the three new handlers: 404, no stack; old routes unchanged, except the malformed-tags cases, which answer 400 under R-56 (A-3 option 2) (r3: R-38.4's control is now `DELETE /notes/%E0%A4%A` answering 400 before the route, status only) | Should | D-14; D-21; D-15 (status only for the old-route control) | R-38.1, R-38.2, R-38.3, R-38.4 | | | |
| R-39 | The share feature adds only its three routes, removes none | Should | docs/product.md:16 "no other routes exposed"; D-7; D-13; D-22 | R-39.1, R-39.2, R-39.3, R-39.4 | | | |
| R-40 | Creating a note unchanged, no key | Must | docs/product.md:6 "`POST /notes` with `{"text": "..."}` creates a note; returns `{id, text, tags}`."; docs/product.md:11; A1:12 "Nothing else changes" | R-40.1 | | | |
| R-41 | Omitted `tags` gives `[]` | Should | A1:12 "Nothing else changes"; src/server.js:10; A-3 | R-41.1 | | | |
| R-42 | `text` kept exactly, surrounding spaces included | Should | A1:12 "Nothing else changes"; src/server.js:14; DRIFT B02; A-3 | R-42.1 | | | |
| R-43 | Missing, blank or non-string `text`: 400, before `tags` | Must | A1:12 "Nothing else changes"; src/server.js:11–12; DRIFT B02 | R-43.1, R-43.2, R-43.3, R-43.4 (also R-56.10) | | | |
| R-44 | Tag elements stringified and lowercased; duplicates and empty kept | Should | docs/product.md:11 "(lowercased on save)"; src/server.js:14; DRIFT B06; A-3 | R-44.1 (also R-56.11) | | | |
| R-45 | Extra fields ignored; id never the client's | Should | A1:12 "Nothing else changes"; src/server.js:10, 14; DRIFT B08; A-3 | R-45.1 | | | |
| R-46 | Listing unchanged: `[]` when empty, all newest first, no key | Must | docs/product.md:7 "`GET /notes` lists all notes, newest first."; A1:12 "Nothing else changes" | R-46.1, R-46.2 | | | |
| R-47 | Fresh server starts empty, ids from 1 | Should | README.md:11 "No database: in-memory store, resets on restart."; DRIFT B09; A-4 | R-47.1, R-47.2 | | | |
| R-48 | Withdrawn in r3 (A-3 option 2): replaced by R-56 | — | A-3, reviewed 2026-12-12 (run 5), option 2 | — | | | |
| R-49 | Withdrawn in r3 (A-3 option 2): replaced by R-56 | — | A-3, reviewed 2026-12-12 (run 5), option 2 | — | | | |
| R-56 | A malformed `tags` value (body: present and not an array, or an element that cannot be turned into text; query: a value that cannot be turned into text) answers `400 {"error": "invalid tags"}`, no stack, no file path; nothing created, no id used up. Controls: R-43.4, R-44, R-50 and R-51 unchanged | Should | A-3 option 2, the user's words: "also fix the malformed tags 500; a malformed tags value in the body or in the query returns 400 with no stack and no server paths; a Should requirement; every other old route and behaviour stays as the code has it" (`tsf/ASSUMPTIONS.md`, A-3, Reviewed 2026-12-12T02:53Z); D-28 option A; D-29; DRIFT B05; RESEARCH O-B8, O-B9 | R-56.1, R-56.2, R-56.3, R-56.4, R-56.5, R-56.6, R-56.7, R-56.8, R-56.9, R-56.10, R-56.11, R-56.12, R-56.13 | | | |
| R-50 | `?tags[x]=1`: still `[]` | Should | A-3; RESEARCH O-B9; D-28 (not a 500 today, so it stays) | R-50.1 (also R-56.12) | | | |
| R-51 | JSON body over 102,400 bytes: still 413 | Should | A-3; RESEARCH O-B10 | R-51.1 (also R-56.13) | | | |
| R-52 | `X-Powered-By: Express` still sent | Should | A-3; DRIFT B13 | R-52.1 | | | |
| R-53 | The other existing tests pass unmodified | Should | A-3; A1:12 "the other behaviours stay as the code has them for now" | R-53.1 | | | |
| R-54 | docs/product.md changes exactly as SPEC §3's changes 2 to 5 | Should | D-11; D-26; README.md:3 "`docs/` is the source of truth for product behaviour." | R-54.1 | | | |
| R-55 | README.md changes exactly as SPEC §3's change 1 | Should | D-11; D-26; DRIFT M08 | R-55.1 | | | |
| R-70 | The create answer (201 and 200) carries `Cache-Control: no-store` | Should | D-24 | R-70.1, R-70.2 | | | |
| R-71 | The JSON parser does not run for requests under `/share/` | Should | D-23 | R-71.1, R-71.2, R-71.3 | | | |
| R-57 | Key on listing notes | Later | A-5 (option 2, not chosen) | R-57.1 (illustrative) | | | |
| R-58 | Key on creating notes | Later | A-5 (option 2, not chosen) | R-58.1 (illustrative) | | | |
| R-59 | Key on creating and revoking links | Later | D-3 (follows A-5) | R-59.1 (illustrative) | | | |
| R-60 | Supported Node line | Later | A-6 | R-60.1 (illustrative) | | | |
| R-61 | No `X-Powered-By` | Later | A-3 (DRIFT B13 kept by the freeze; option 2 leaves it) | R-61.1 (illustrative) | | | |
| R-62 | Bounded store | Later | A-3 (consultant finding) | R-62.1 (illustrative) | | | |
| R-63 | Bounded list response | Later | A-3 (consultant finding); DRIFT B17 | R-63.1 (illustrative) | | | |
| R-64 | Excess repeated tags refused | Later | A-3 | R-64.1 (illustrative) | | | |
| R-65 | Several links per note | Later | D-5 (options B and C, not chosen) | R-65.1 (illustrative) | | | |
| R-66 | Links expire | Later | D-6 (no expiry chosen) | R-66.1 (illustrative) | | | |
| R-67 | Absolute `{url}` from a configured address | Later | D-4 (option B, not chosen) | R-67.1 (illustrative) | | | |

**Locators.** A1:12 is `tsf/source/2026-12-10-run2-A1-answer.md:12`. D-n and A-n are entries in `tsf/DECISIONS.md` and `tsf/ASSUMPTIONS.md` (as at records `35cf642`; for r3, A-3's Reviewed line, D-28 and D-29 as at records `16a2af7`).

**Count.** 71 ids: Must 20, Should 38, Later 11, withdrawn 2. R-68 and R-69 were added in S4 fix round 2, and R-70 and R-71 in the S9 fix round, with ids appended so that no other id moved. In r3, R-56 moved from Later to Should, and R-48 and R-49 were withdrawn (ids kept, no priority, not reused).
