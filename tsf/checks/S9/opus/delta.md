# S9 delta check of what Opus did not make (Opus)

**What I read, read-only in the records worktree:**
- `tsf/checks/S9/fixes-astra.md` (12 items) and `tsf/checks/S9/astra-fix-note.md`;
- `git diff 9b10fa7 118c166 -- tsf/spec/SPEC.md`, for §7, §8, §10, §11, §12, §14, §15, §16 (Astra's);
- §3 in full at `118c166` (the supervisor's rewrite, landed at `9b10fa7`; compared with `git diff b66c62d 9b10fa7`).

**Checked §3 against:**
- FINDINGS items 2, 10, 11, 12, 24 and 31;
- D-11 and D-26;
- R-54 and R-55 as I wrote them (`0de7458`);
- every behaviour in §6.

`L:n` is a line of SPEC.md at `118c166`.

**The splice is faithful.** I ran a per-section comparison of SPEC at `118c166` against my commit `0de7458`:
- §1 to §6, §9, §10, §12, §13 and §17 are identical;
- only §7, §8, §11, §14, §15 and §16 differ, which are Astra's sections;
- `TRACE.md` at `118c166` is identical to mine.

---

## 1. Astra's assigned items

| # | Item | Verdict | Evidence |
|---|---|---|---|
| 1 | Item 4: the 102,400-byte limit applies only where the parser runs | **PASS** | §7.3: "Where the JSON parser runs, including `POST /notes` and old routes, a JSON body over 102,400 bytes is refused with 413 … The three share routes and paths under `/share/` do not parse bodies (D-21, D-23)." §8.1, the `text` row, and §14 Limits say the same. |
| 2 | Item 5: §11 Security names R-14.1–R-14.5 | **PASS** | "the exact 401 body/challenge for missing, unset, wrong, repeated and unusable-key cases (R-14.1–R-14.5; …)" |
| 3 | Item 6: §16, publish the public address | **PASS** | Step 2: "Publish the server's public address to workspace callers, who prefix it to `/share/<token>` (D-4)." |
| 4 | Item 7: R-70 in §11 and §15 | **PASS** | §11 Privacy: "Verify `POST /notes/:id/share` responses 201 and 200 carry `Cache-Control: no-store` (R-70; D-24)". §15.2 row R-70. |
| 5 | Item 8: D-25 in §15 and §16 | **PASS** | §15.1 P: "Try assigned ports 4301–4309 in order, moving to the next when the child reports `EADDRINUSE` … This works in the namespace, under `npm test` and in CI." The §16 `PORT` row says the same. |
| 6 | Item 13: "section 3's exact wording" | **PASS** | The §15.2 R-54/R-55 row and §15.5 item 4 now read "against section 3's exact wording", with D-26. |
| 7 | Item 16: R-39.3 row matches §6 | **PASS** | "GET empty `/share/` and an extra segment => 404, both with all three headers … §6 governs." |
| 8 | Item 18: advisory re-check optional for done | **PASS** | §15.5 item 5: "If the re-check is not made, list it as unverified; done still stands." |
| 9 | Item 21: §16 user steps | **PASS** | Step 2: "run one process … Forward only GET and HEAD on `/share/`". Step 4: "Before deploying, save what you need from `GET /notes`". Step 5: "Decide the product licence and any legal or retention duties". |
| 10 | Item 22: §8.2 "writes it to no output" | **PASS** | §8.2 |
| 11 | Item 23: R-36.5 is review plus tests | **PASS** | §11 Reliability: "R-36.5 requires both review and path tests (§15.2)" |
| 12 | R-71 row in §15, with the control | **PASS** (S-1) | §15.2 row R-71, with "control POST `/notes` with `{` returns 400 (D-23)". But see S-1 on the method. |
| — | FINDINGS item 11, §7.3 half (my fix list's item 7, left to its owner) | **PASS** | §7.3: "each delete reaching its guard is refused (D-1, D-16). Earlier parser or path-decoding failures can respond before the guard." It agrees with my §5.2. |

**Nothing else moved.** Every changed line in §7, §8, §11, §14, §15 and §16 maps to an item above. §10 and §12 are unchanged, which is right: no item needed them.

**Astra's mapping of my final criteria:**

| My criteria | §15 | Verdict |
|---|---|---|
| R-14.1–R-14.5 | "**I/N:** missing header …, unset key …, wrong key, repeated raw header lines, and unusable key; assert each 401 has the exact JSON error and challenge" | **PASS**. N covers R-14.4. |
| R-70.1, R-70.2 | "first and repeated POST … 201 and 200 respectively, each with `Cache-Control: no-store`" | **PASS** |
| R-71.1–R-71.3 | "**I:** malformed and oversized JSON bodies on unmatched paths under `/share/` … 404 with all three D-13 headers and no stack; control …" | **PASS on content, FAIL on method** (S-1) |
| **R-11.2, R-35.4, R-35.5** | **absent** | **FAIL** (M-1) |

## 2. §3 (the supervisor's rewrite)

| Check | Verdict | Evidence |
|---|---|---|
| FINDINGS 2: no backslashes; fenced blocks | **PASS** | L:64–92: five fenced blocks with plain quotes (`realm="notely"`, `{"error": "unauthorized"}`) |
| FINDINGS 10 / D-26: each change with its ticket | **PASS** | Each numbered change names its ticket (delete-key, tag, share-link) and says "as that ticket's first commit" |
| FINDINGS 11: the A-5 boundary not as fact; the tag edge; "malformed" dropped; "reaches the route"; printable ASCII | **PASS** | Change 5: "They are meant to sit behind the operator's boundary". Change 3: tag parsing. "An unknown or revoked link returns 404". Change 2: "every delete that reaches the route", "(a space is allowed only between characters)". |
| FINDINGS 12: the B rows | **PASS** (S-2) | L:59–60 split them into B11, B12, B14, B16, B18 (changed by design) and the rest (kept). See S-2 for B04/B07. |
| FINDINGS 24: D-5 recurrence | **PASS** | Change 5: "a revoked token is forgotten and could only come back if the same random value were drawn again, which is negligible" |
| FINDINGS 31: declared range against the locked version | **PASS** | L:48: "Express declared as `^4.19.2` and locked at 4.22.3, with 67 other packages" |
| D-11 | **PASS** | Change 1 equals D-11's README sentence word for word. D-11 now says §3 "gives the exact wording of every change to both documents". |
| R-54.1 and R-55.1 as I wrote them | **PASS** | R-54.1: "only section 3's changes 2 to 5, word for word". §3 numbers them 2 to 5, all in `docs/product.md`. R-55.1: "change 1". |
| Every sentence of changes 1 to 5 true of §6 | **PASS, except S-3 and N-1** | See below. |

**Each sentence of the five changes, against §6:**

- **Change 1.** True: the key is the only secret (D-11).
- **Change 2.**
  - Unusable key → 401 and one warning: R-7, R-8, R-10, R-68, R-69.
  - The header twice → 401: R-5.1, R-14.4.
  - Every 401 carries the challenge and body: R-14, now "Every 401 from `DELETE /notes/:id`".
  - A missing note without the right key → 401: R-11.1, R-11.2.
  - All true.
- **Change 3.**
  - Split on commas, lowercased, not trimmed: R-17, R-18.
  - Empty piece → the empty tag: R-19.1.
  - Empty `tags` → no filter: R-16.1.
  - All true.
- **Change 4.** The heading; R-54.
- **Change 5.**
  - Anyone may create or revoke: R-22.
  - A path, with the public address in front: D-4.
  - 32 bytes, base64url: R-23.
  - One live link; the same url again: R-27.
  - Deleting a note revokes its link: R-30.
  - Links end on restart: R-32.
  - Revoked forgotten, with negligible recurrence: D-5, R-28.
  - Unknown or revoked → 404 JSON: R-25, R-26.
  - Every response under `/share/` carries the three headers: R-36, R-39.2, R-39.3, R-37, R-71.
  - All true, **except**: "the answer to `POST /notes/:id/share` carries `Cache-Control: no-store`" (S-3). And "exposes only `GET /share/<token>`" against §16's "GET and HEAD" (N-1).

## 3. Defects

### MUST FIX

**M-1. §15.2 maps no evidence for three §6 criteria: R-11.2, R-35.4 and R-35.5.**
- **[ran]** A `python3 -I` coverage script over SPEC at `118c166` (ranges and whole-requirement rows expanded) reports: "107 criteria; missing from §15: ['R-11.2', 'R-35.4', 'R-35.5']".
- I added these criteria in the parallel S9 round (`0de7458`). The fix list given to Astra named only R-70, R-71 and R-14.3–R-14.5, so the gap comes from the two parallel rounds, not from Astra's work.
- §15.5 item 1 requires test names for "every criterion ID mapped to a test in §15.2". Unmapped criteria would never get a test.

**Fix:** in §15.2:
- in the row "R-11.1, R-12.1, R-13.1", add R-11.2: "| R-11.1, R-11.2, R-12.1, R-13.1 | **I:** absent key on missing id => 401; wrong key on missing id => 401; valid key on missing id => 404 JSON; valid key and `0x7` => 204 and note 7 absent. |"
- extend the R-35 row's criteria to "R-35.1 to R-35.5", adding: "**I + C:** a controlled token with a letter; the same letter percent-encoded (`%41` for `A`) => 200 with the note (R-35.4); a trailing slash `/share/T/` => 200 with the note (R-35.5) (D-6)."

### SHOULD FIX

**S-1. §15.2, row R-71: method "I" cannot send R-71.1.** R-71.1 sends `GET /share/x/y` **with a body** (`{`). `fetch` refuses a body on GET and HEAD. **[ran]** today in the clean environment under `unshare -n`: `fetch(url, {method: "GET", body: "{"})` gave `TypeError: Request with GET/HEAD method cannot have body.` So the in-process `fetch` client of method I cannot send it. The S9 throwaway x12 sent it with `node:http` (`tsf/checks/S9/opus-fix-note.md`).

**Fix:** "| R-71 | **N** (R-71.1: a `GET` with a body needs `node:http` or `node:net`; `fetch` refuses one) **and I** (R-71.2, R-71.3): …".

**S-2. §3, row "The other B rows (B01–B10, B13, B15, B17) … Kept as it is" (L:60): B04 and B07 change under `/share/`.** D-23 stops the JSON parser for any path under `/share/`. A malformed body (B04, today 400 HTML) or an oversized body (B07, today 413) sent to a path under `/share/` now answers 404 with the D-13 headers (R-71; x12). Elsewhere they are unchanged.

**Fix:** move B04 and B07 into row L:59 with: "for paths under `/share/` only, a malformed or oversized body answers 404 with the D-13 headers instead of 400 or 413, because the parser does not run there (B04, B07; D-23)". In L:60, list "B01–B03, B05, B06, B08–B10, B13, B15, B17".

**S-3. §3, change 5, last clause: "the answer to `POST /notes/:id/share` carries `Cache-Control: no-store`".** D-24 and R-70 require it on the 201 and the 200 only. A 404 from that route (a missing note, or D-14's error answer) is not required to carry it. The sentence, copied into the user's document, overclaims.

**Fix:** "…; the 201 and 200 answers to `POST /notes/:id/share` carry `Cache-Control: no-store`." Alternatively, add an R-70.3 requiring it on every answer of that route. That would be a new rule, so the supervisor would have to decide it.

### NOTE

- **N-1. §3 change 5, "which exposes only `GET /share/<token>` to the public", against §16 step 2, "Forward only GET and HEAD on `/share/`".** HEAD is a GET without a body, so the two are compatible in meaning, but the user's document and §16 should say the same thing. **Fix (optional):** "exposes only `GET` (and `HEAD`) on `/share/<token>`".
- **N-2. §3 change 3's lead-in: "No ticket changes the behaviour; this line lands with the tag ticket."** The tag ticket does change behaviour (AND). The sentence means that no ticket changes the parsing this line describes. **Fix:** "The parsing this line describes is unchanged (D-9); the line lands with the tag ticket."

## 4. Checked / not checked

**Ran:**
- read-only `git -C records`: `cat-file`, `log 35cf642..118c166`, `show` of SPEC at `b66c62d`, `9b10fa7` and `118c166`, TRACE at `118c166`, both fix files and the note;
- per-section extraction and diff;
- the per-section comparison against my `0de7458`;
- the coverage script;
- a commit with a secret scan.

**Not checked:**
- s9 reviewers' reports beyond FINDINGS (`flowwalk/`, `panel/`);
- any new throwaway beyond the one-line `fetch` check in S-1.

**Not done:** no write to records, no fixes, no `gh`/push/fetch, no product code.
