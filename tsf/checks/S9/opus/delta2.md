# S9 delta 2: the supervisor's §3 fixes (Opus)

**What I read, read-only:** `git -C /root/work/tsf-wt/records diff 118c166 9effdf4 -- tsf/spec/SPEC.md`.
- Three hunks, all in §3.
- The same range changes no `TRACE.md`, `DECISIONS.md` or `ASSUMPTIONS.md` (diff empty). The other files in the range are the two delta checks.

## 1. Item by item

| Item | Verdict | The new text, and whether it is true of §6 |
|---|---|---|
| My **S-2** (B04, B07 under `/share/`) | **PASS** | The changed row is now "B04, B07, B11, B12, B14, B16, B18": "under `/share/` only, a malformed or oversized JSON body no longer answers 400 or 413, because the parser does not run there (B04, B07; D-23)". True of R-71.1 and R-71.2 (404 with the headers, not 400 or 413) and of R-71.3 (`POST /notes` still 400). The kept row is "B01–B03, B05, B06, B08–B10, B13, B15, B17, and B04 and B07 outside `/share/`". **All 18 B rows are accounted for, each exactly once** (B04 and B07 split by path). |
| My **S-3** (POST `no-store` scope) | **PASS** | Change 5 now says "the 201 and 200 answers to `POST /notes/:id/share` carry `Cache-Control: no-store`". That is exactly R-70.1 and R-70.2 (D-24). |
| My **N-1** (GET and HEAD) | **PASS** | Change 5 now says "exposes only `GET` and `HEAD` on `/share/<token>` to the public", which matches §16 step 2 ("Forward only GET and HEAD on `/share/`"). |
| My **N-2** (change 3's lead-in) | **PASS** | It now reads "with the tag ticket. The parsing this line describes is unchanged (D-9)." The line it introduces (split on commas, lowercased, not trimmed, empty piece = empty tag, empty `tags` = no filter) is still true of R-16 to R-19. |
| Astra's SHOULD (repeated header only for deletes that reach the route) | **PASS** | Change 2 now says "A delete that reaches the route carrying the header more than once returns 401". That is consistent with R-5.1, R-14.4 and §5.2 step 3's pre-route failures. A body that fails the parser, or an id that cannot be decoded, answers 400 or 413 before the guard (§5.2; §7.3). |

**Every sentence of the five changes, re-read at `9effdf4`, is true of §6.** Changes 1 and 4 are unchanged since my delta (true). Changes 2, 3 and 5 are as above. The rest of change 5 is unchanged and was true in my delta.

## 2. Did anything else move?

**No.** The three hunks are:
- the two B rows (L:59–60);
- change 2's second sentence;
- change 3's lead-in, and change 5's "GET and HEAD" and "201 and 200".

No other line of SPEC changed.

## 3. Defects

**MUST FIX:** none.

**SHOULD FIX:** none.

**NOTE:** none.

## 4. Checked / not checked

**Ran:**
- read-only `git -C records`: `cat-file`, `log 118c166..9effdf4`, `diff --stat`, the SPEC diff, the TRACE and entries diff (empty);
- a commit with a secret scan.

**Not done:** no write to records, no fixes, no `gh`/push/fetch, no product code.
