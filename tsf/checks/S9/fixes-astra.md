# S9 fix round: sections 7, 8, 10, 11, 12, 14, 15, 16 (Astra)

From `tsf/checks/S9/FINDINGS.md`; item numbers refer to it. Opus adds in parallel: **R-70** (D-24: `POST /notes/:id/share` answers with `Cache-Control: no-store`, on 201 and 200), **R-71** (D-23: the JSON parser does not run for requests under `/share/`; a malformed or oversized body there answers 404 with the D-13 headers and no stack; the control `POST /notes` with `{` still answers 400), and **R-14.3–R-14.5** (every 401 from `DELETE` carries the body and the challenge: wrong key, repeated header, unusable key). Map them in section 15.

1. **Item 4.** Sections 7, 8 and 14: the 102,400-byte limit applies where the JSON parser runs: `POST /notes` and the old routes. The three share routes and paths under `/share/` do not parse bodies (x10; D-21, D-23).
2. **Item 5.** Section 11's security row: say which criteria assert the 401 body and challenge (R-14.1–R-14.5).
3. **Item 6 / D-4.** Section 16 gains a user step: publish the server's public address to the workspace's callers, who put it before `/share/<token>`.
4. **Item 7 / D-24.** Sections 11 (privacy) and 15: R-70.
5. **Item 8 / D-25.** Sections 15 and 16: the startup tests try 4301–4309 in order and move on at `EADDRINUSE`; they work in the namespace, under `npm test` and in CI.
6. **Item 13.** Section 15's R-54 and R-55 rows and done item 4: "section 3's exact wording".
7. **Item 16.** Section 15.2's R-39.3 row matches section 6, which governs.
8. **Item 18.** Section 15.5: if the advisory re-check is not made, it is listed as unverified and done stands.
9. **Item 21.** Section 16's user steps:
   - Forward only `GET` and `HEAD` on `/share/` through the boundary.
   - Save what you need from `GET /notes` before deploying, because the deploy empties the store.
   - Run one process.
   - The product's licence and any legal or retention duties are yours to decide.
10. **Item 22.** Section 8.2: "writes it to no output".
11. **Item 23.** Section 11: R-36.5 is review plus tests, not review only.
12. **R-71 in section 15.** Add the row, with the control.

Change nothing else. Record the round in `tsf/checks/S9/astra-fix-note.md`.
