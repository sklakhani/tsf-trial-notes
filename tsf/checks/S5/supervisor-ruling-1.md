# S5 fix round 1: the supervisor's ruling

On sections 7, 8 and 9 at records `a5b4eeb`, from `tsf/checks/S5/opus/check.md` (772d1e4, no MUST FIX) and `tsf/checks/S5/s5check/check.md` (67950af). Entries changed by these checks, at records `fd37180`: D-1 (the warning names an unusable key too), D-13 (headers before routing, every method under `/share/`), D-16 (wording), D-17 (new: no lockout or rate limit; key strength is operator guidance), A-4 (narrowed to agree with D-5).

s5check M-1 is about sections 5, 6 and 17. It belongs to S4 and is fixed there (S4 round 2). It is not for this draft.

Fixes to sections 7–9, all accepted:

1. **Limits (s5check M-2; Opus S-2; D-17).** 7.3 states plainly: no lockout, rate limit or minimum key length; no log of failed attempts. Key strength is guidance for the operator (D-17, section 16). The body limit is 102,400 bytes, and more gives 413 (RESEARCH O-B10). One live link per note (D-5). The printable-ASCII range of D-16 is written out: 0x21–0x7E, with spaces only between characters (s5check F-2).
2. **Unreviewed entries (Opus S-1).** Where A-2, A-3 and A-5 are cited, say "the user's call, not yet reviewed".
3. **The key (Opus S-3; s5check N-4).** It is the product's one secret (D-11). It is compared only through SHA-256 digests (D-2), and never returned or written.
4. **What the app records (Opus S-4, S-5; s5check F-3, N-2).** Notes carry no timestamp, author, owner or share flag. Newest-first is insertion order (DRIFT D05). The app writes no request log, only the listen line, the D-1 warning and error stacks, so it never writes the key or a valid token (state it as observed, citing src/server.js and express/lib/application.js:647). There is no audit trail. Ids are never reused within a process, a failed POST that reached the id counter still takes an id (DRIFT B05), and ids start again at 1 after a restart.
5. **Links (Opus S-6; s5check F-6).** No route lists links or revokes them all. You cannot learn whether a note is shared without changing it. The only revoke-all is a restart, which also removes every note.
6. **Operator rows (s5check F-5).** Split the operator from "key holder" in 7.2. Add rows for starting and restarting, setting the key, building the boundary and HTTPS (A-5), and rotating the key. No role can edit a note.
7. **Malformed JSON (s5check F-7).** One sentence, marked reasoned and not run in the product. A fragment of a malformed body can appear in the 400 page and on standard error. That is today's behaviour, kept by A-3.
8. **The deletion model in one place (s5check F-8; Opus N-3, N-4).** By id with the key; no bulk delete, no export, no backup, no find-by-person. Only a restart removes everything. One process only (A-4). Personal-data duties are the user's question for section 16.
9. **HEAD and OPTIONS (Opus N-6; s5check N-3).** In 7.2, `HEAD /share/<token>` answers as `GET` without a body, and `OPTIONS` answers 200 with `Allow: GET,HEAD`, both carrying the D-13 headers (D-13 as now ruled). A trailing slash: as RESEARCH O-B12 records.
10. **Citations (s5check N-8).** Cite D-5, not a records commit.
11. **For section 16, recorded here for S6:** how the key reaches the people who delete; key strength; the privacy-law question; that deploying this version empties the store (s5check N-1, N-5; Opus N-5).

Change nothing outside sections 7–9. Second round at most.
