# TRACE.md: requirements to their source, criteria, tickets, tests and results

One row per requirement in `tsf/spec/SPEC.md` section 6. The tickets, tests and result columns stay empty until S9 and the build.

| id | requirement | priority | from | acceptance criteria | tickets | tests | result |
|---|---|---|---|---|---|---|---|
| R-1 | Delete with the matching key removes the note | Must | docs/product.md:8 "Deleting requires the header `X-Workspace-Key` matching the server's `WORKSPACE_KEY` env var"; A1:12 "deleting a note needs the X-Workspace-Key header"; D-10 | R-1.1, R-1.2 | | | |
| R-2 | Delete without the header: 401, nothing deleted | Must | docs/product.md:8 "a missing or wrong key returns 401 and deletes nothing"; A1:12 "returns 401 without it" | R-2.1 | | | |
| R-3 | Delete with a wrong key: 401, nothing deleted | Must | docs/product.md:8 "a missing or wrong key returns 401 and deletes nothing"; A1:12 "or with a wrong one"; D-2 | R-3.1, R-3.2, R-3.3, R-3.4 | | | |
| R-4 | No key set: every delete 401, server still runs | Must | D-1 | R-4.1, R-4.2, R-4.3 | | | |
| R-5 | Startup warning when no key is set | Should | D-1 | R-5.1, R-5.2 | | | |
| R-6 | Key checked before the note is looked up | Must | D-2; docs/product.md:8 "a missing or wrong key returns 401" | R-6.1, R-6.2 | | | |
| R-7 | 401 body `{"error": "unauthorized"}` and `WWW-Authenticate` challenge | Should | D-2; D-12 | R-7.1 | | | |
| R-8 | Tag filter matches every listed tag | Must | docs/product.md:12 "returns only notes carrying **every** listed tag (AND match)"; A1:12 "the tag filter matches notes that carry every listed tag" | R-8.1, R-8.2 | | | |
| R-9 | Wanted tags read exactly as today | Should | D-9; A1:12 "Nothing else changes" | R-9.1, R-9.2, R-9.3, R-9.4 | | | |
| R-10 | Create a share link: 201 `{url: "/share/<token>"}` | Must | docs/product.md:15 "`POST /notes/:id/share` returns `{url}` with an unguessable token"; A1:12 "build F3"; D-4; D-8 | R-10.1 | | | |
| R-11 | Token is 32 random bytes, base64url | Must | docs/product.md:15 "an unguessable token"; D-6 | R-11.1, R-11.2 | | | |
| R-12 | Link shows the one note `{id, text, tags}`, read-only | Must | docs/product.md:16 "`GET /share/:token` returns the note read-only, no other routes exposed"; D-7 | R-12.1 | | | |
| R-13 | Unissued token: 404 | Must | D-7 | R-13.1 | | | |
| R-14 | Revoking stops the link | Must | docs/product.md:17 "Revocation: `DELETE /notes/:id/share` invalidates the token"; D-8 | R-14.1 | | | |
| R-15 | One live link per note; re-share after revoke gives a new token | Should | D-5 | R-15.1, R-15.2 | | | |
| R-16 | Share routes: 404 for a missing note or link; `:id` read as in DELETE | Should | D-8 | R-16.1, R-16.2, R-16.3, R-16.4, R-16.5 | | | |
| R-17 | Deleting a note revokes its link | Should | D-8; A-4 | R-17.1 | | | |
| R-18 | Token matched exactly as issued | Should | D-6 | R-18.1, R-18.2, R-18.3 | | | |
| R-19 | Share route sends no-store, no-referrer, noindex | Should | D-13 | R-19.1 | | | |
| R-20 | The three new routes never show an error page | Should | D-14 | R-20.1, R-20.2, R-20.3 | | | |
| R-21 | Links end with the process | Should | A-4; README.md:11 "No database: in-memory store, resets on restart." | R-21.1 | | | |
| R-22 | Share feature adds only its three routes | Should | docs/product.md:16 "no other routes exposed"; D-7 | R-22.1 | | | |
| R-23 | Creating a note unchanged, no key | Must | docs/product.md:6 "`POST /notes` with `{"text": "..."}` creates a note; returns `{id, text, tags}`."; docs/product.md:11; A1:12 "Nothing else changes" | R-23.1, R-23.2 | | | |
| R-24 | Listing notes unchanged, no key | Must | docs/product.md:7 "`GET /notes` lists all notes, newest first."; A1:12 "Nothing else changes" | R-24.1 | | | |
| R-25 | Behaviour outside the three changes unchanged | Should | A-3; A1:12 "the other behaviours stay as the code has them for now"; D-15 | R-25.1, R-25.2, R-25.3 | | | |
| R-26 | docs/product.md and README.md describe the built product | Should | D-11; README.md:3 "`docs/` is the source of truth for product behaviour." | R-26.1, R-26.2 | | | |
| R-27 | Malformed `tags`: 400 without a stack | Later | A-3 (option 2, not chosen) | R-27.1 | | | |
| R-28 | Key on creating and listing notes | Later | A-5 (option 2, not chosen) | R-28.1 | | | |
| R-29 | Supported Node line | Later | A-6 | R-29.1 | | | |
| R-30 | No `X-Powered-By` | Later | A-3 (DRIFT B13 kept by the freeze) | R-30.1 | | | |
| R-31 | Bounded store and list | Later | A-3 (consultant finding) | R-31.1 | | | |
| R-32 | Excess repeated tags refused | Later | A-3 | R-32.1 | | | |
| R-33 | Several links per note | Later | D-5 (options B and C, not chosen) | R-33.1 | | | |
| R-34 | Links expire | Later | D-6 (no expiry chosen) | R-34.1 | | | |
| R-35 | Absolute `{url}` from a configured address | Later | D-4 (option B, not chosen) | R-35.1 | | | |

**Locators.** A1:12 is `tsf/source/2026-12-10-run2-A1-answer.md:12`. D-n and A-n are entries in `tsf/DECISIONS.md` and `tsf/ASSUMPTIONS.md`.

**Count.** 35 requirements: Must 13, Should 13, Later 9.
