# S9 fix round: sections 2, 4, 5, 6, 13, 17 and TRACE (Opus)

From `tsf/checks/S9/FINDINGS.md`; item numbers refer to it. New ids are fixed here so that section 15 can use them in parallel: **R-70** (D-24) and **R-71** (D-23), both Should, appended at the end of section 6.3; **R-14.3, R-14.4, R-14.5** (item 5).

1. **Item 1 / D-23.**
   - Add R-71 (Should): "The JSON parser does not run for requests under `/share/`." Criteria:
     - `GET /share/x/y` with `Content-Type: application/json` and the body `{` answers 404 with the D-13 headers and no stack.
     - `PUT /share/<live token>` with a body over 102,400 bytes answers 404 with the headers, not 413.
     - The control: `POST /notes` with the body `{` still answers 400 as today.
   - Section 13.2: the order of parts gains "the JSON parser skips paths under `/share/`", and the edge for share-shaped paths with wrong methods and bodies (item 20) is stated.
2. **Item 5.** R-14 states that every 401 from `DELETE /notes/:id` carries the JSON body and the challenge. Add R-14.3 (wrong key), R-14.4 (header sent twice) and R-14.5 (an unusable key, `" k"`), each with the exact body and header.
3. **Item 6 / D-4.** Section 2's link-reader row and section 5.3 step 5: the caller puts the server's public address, published by the operator, before the path.
4. **Item 7 / D-24.** Add R-70 (Should): "`POST /notes/:id/share` answers with `Cache-Control: no-store`." Criteria: on 201 and on 200; and the D-13 Referrer and Robots headers are not required there.
5. **Item 8 / D-25.** Section 13.5: the startup tests try 4301–4309 in order, moving on at `EADDRINUSE`, and fail only if all are taken or the child exits otherwise. This works in the namespace, under `npm test` and in CI. Keep "one file, one after another". The 13.4 port row follows.
6. **Item 9.** Section 13.2 names the three `makeApp` options (`workspaceKey`, `randomBytes`, `linkStore`). It names the link store's operations by meaning: look up a note by token; look up a token by note; link; unlink. It says the exact interface is fixed by the ticket (`Interfaces fixed here`). No signatures beyond that.
7. **Item 11.** Section 5.2 step 3 and section 7: a `DELETE` whose id cannot be decoded, or whose JSON body is malformed or too large, still answers 400 or 413 before the route, as today (A-3). So "every delete returns 401" means every delete that reaches the route.
8. **Item 13.** R-54.1: "a diff of `docs/product.md` shows only section 3's changes 2 to 5, word for word". R-55.1: section 3's change 1, word for word.
9. **Item 15 / D-6.** R-35: add a criterion. `GET /share/<token with one letter percent-encoded>` answers 200, and `GET /share/<token>/` answers 200 (trailing slash). Change "matched exactly" wording where it overclaims.
10. **Item 16.** Section 6's preamble: "Where section 15 restates a criterion differently, section 6 governs." R-39.3 states that `GET /share/` and `/share/T/x` answer 404 with the three headers (D-13).
11. **Item 19.** Section 13.4: add the rejected alternative "a second listener or port for the public route", with its reason.
12. **Item 20.** As in 1: state, in section 13.2 or 13.6, the wrong-method and body cases on `/notes/:id/share`.
13. **Items 25–29.**
    - The glossary gains "link store", "assigned port range" and "X-n".
    - R-11 gains a criterion: a wrong key on a missing note answers 401.
    - R-21.1 sends no key.
    - Edges stated in section 5.4 or 13.6: `OPTIONS /notes/:id/share` answers 200 `Allow: POST,DELETE` (Express); a conditional GET with a matching `If-None-Match` may answer 304 (the weak ETag of `res.json`); a key header padded with spaces matches, because Node trims it.
    - Section 13.5: new test files are named `*.test.js`.
14. **TRACE:** add the R-70 and R-71 rows and the new criteria, and update the counts.

Change nothing else. Record the round in `tsf/checks/S9/opus-fix-note.md`.
