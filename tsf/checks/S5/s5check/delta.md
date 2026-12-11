# S5 delta check, round 1 (s5check)

Change checked: records `a5b4eeb` to `e6eb30a`, `tsf/spec/SPEC.md` sections 7, 8, 9 only. Read in `/root/work/tsf-wt/records` (read only): the ruling `tsf/checks/S5/supervisor-ruling-1.md`, the drafter's note, D-1, D-13, D-16, D-17 (`tsf/DECISIONS.md`) and A-4 (`tsf/ASSUMPTIONS.md`) at `e6eb30a`. I did not read Opus's key or check.

**How I checked.** I cut sections 7 to 9 out of both commits and compared them word by word (`git diff --no-index --word-diff`), so "nothing else moved" is checked on every word, not on a sample. I also read the new text whole. **Ran:** that comparison and greps only. **Reasoned:** nothing new. **Relied on, not rerun by me:** the `HEAD` and `OPTIONS` answers (D-13, ruled after Opus's run X7); `express/lib/application.js:647` I read in the installed copy in another worktree (`/root/work/tsf-wt/w/3-01-opus/node_modules`, lines 645 to 647: `logerror` writes `err.stack` unless the environment is `test`). I ran nothing from it and did not check its version against the lock. **Not verified:** "S4 ruling 1 item 9" (7.1 still cites it; it is under `tsf/checks/`); the product itself (never started by me).

**Verdict: all eleven ruling items and all of my defects that the ruling accepted are applied and correct. Nothing in 7 to 9 moved that the ruling did not ask for, except one thing that should be put back (S-1). No MUST FIX. Two SHOULD FIX, five NOTE.**

## 1. The ruling, item by item

| # | Ruling item | Result | Where, and what I compared |
|---|---|---|---|
| 1 | Limits: no lockout, rate limit, minimum key length, log of failed attempts; body 102,400 bytes and 413; one live link; D-16's range written out | **PASS** | 7.3 last bullet: "There is no lockout, rate limit, minimum key length or log of failed attempts. Key strength is operator guidance, not enforced beyond D-16 (D-17; section 16)… The JSON body limit is 102,400 bytes; the observed 102,401-byte body gives 413 (RESEARCH O-B10). One note has at most one live link (D-5)." RESEARCH O-B10 (ran): 102,400 bytes gave 200, 102,401 gave 413: agrees. 7.3 first bullet: "printable ASCII 0x21–0x7E (`!` through `~`), with spaces allowed only between characters": equals D-16. It matches D-17's Chosen A (nothing enforced, section 16 gives the advice). |
| 2 | "the user's call, not yet reviewed" where A-2, A-3, A-5 are cited | **PASS, with NOTE N-1** | New line under the section 7 heading: "Throughout §§7–9, A-2, A-3 and A-5 are the user's calls, not yet reviewed", and the phrase added inline at 7.1 (twice), 7.2 lead-in, the table rows, 7.3 last bullet, 8.1 first sentence, 9 first paragraph. A few bare cites remain (N-1). The three entries do read `Reviewed: not yet`, so the claim is true. |
| 3 | The key: the one secret (D-11), only through SHA-256 digests (D-2), never returned or written | **PASS** | 8.2 first bullet: "it is the product's one secret (D-11). The app compares it only through SHA-256 digests (D-2), never returns it in a response, and does not deliberately write it to a log." D-2 and D-11 agree. "Does not deliberately write" is hedged and true. |
| 4 | What the app records; no audit trail; ids | **PASS** | 8.1 new paragraph: "No note or link carries a created or updated timestamp, author, owner or share flag. Newest-first is insertion order (DRIFT D05; src/server.js:14–20). The app stores no caller identity or IP address as a note field." (`src/server.js:14` pushes, `:19–20` reverses: correct.) 8.2: "The app writes no request log or audit trail. Its output is the listen line, the D-1/D-16 warning and unhandled error stacks (`src/server.js:41`; Express 4 `lib/application.js:647`, RESEARCH O-B8). No request logger writes a key or valid token". 7.3: "There is no application audit trail of who did what or when (D-17; src/server.js:3–41)". 8.1 `id` row: "IDs are not reused within a process. A failed POST that reaches `nextId++` before a tags error consumes an ID (DRIFT B05); a fresh app starts again at 1" (`src/server.js:14` evaluates `nextId++` before `tags.map`: correct). |
| 5 | Links: no list, no revoke-all, cannot ask without changing, restart is the only revoke-all | **PASS** | 7.3 fourth bullet, new: "No route lists live links or revokes them all (D-7). `POST` creates a link when absent and `DELETE` revokes one, so there is no way to ask whether a note is shared without changing it. Revocation is one note ID at a time; restarting ends every link but also deletes every note (D-5, D-8, A-4)." |
| 6 | Operator separate from key holder; rows for start/restart, setting the key, boundary and HTTPS, rotating the key; no role edits a note | **PASS** | 7.2 table now has the columns workspace caller, key holder, operator, link reader, and the three new rows (start, stop, restart and set `PORT` and `WORKSPACE_KEY`; establish boundary and HTTPS; rotate key). Every cell I compared agrees with D-1, D-2, D-3, D-5, D-7, D-8, D-16 and A-5. Below the table: "No role can edit a note: the input defines no update route (DRIFT B12; D-7)." |
| 7 | Malformed JSON, marked reasoned, not run in the product | **PASS, with S-2** | 8.2: "**[Reasoned, not run in this product]** A malformed JSON body can contribute a fragment of its input to the 400 page and standard error through the parser error (DRIFT B04; s5check F-7); where standard error goes and how long it is kept are not specified." Preceded by "This is retained under the freeze." |
| 8 | Deletion model in one place; no backup; one process; personal-data duties to §16 | **PASS** | New 8.4: "A caller holding the key deletes one note by ID; its link is removed too (docs/product.md:8; D-8). There is no bulk delete, find/delete-by-person or export route; the only way to remove all app-held notes and links together is to restart the process (D-7; A-4). This does not erase external copies. What personal-data duties apply is the user's question for §16". 8.3 adds "One server process only… There is no backup or export. The operator must be told before an upgrade that restarts the process (§16)." 8.2 adds "Deleting makes data unreachable through the API; the app does not specify memory overwriting or removal of copies in logs, dumps or readers' devices." |
| 9 | `HEAD` and `OPTIONS`; trailing slash | **PASS** | After the 7.2 table: "`HEAD /share/<token>` answers as GET without a body; `OPTIONS /share/<token>` answers 200 with `Allow: GET,HEAD`. Both carry D-13's headers, set before routing for every method under `/share/` (D-13, as ruled). The existing Express route matching accepts a trailing slash (RESEARCH O-B13). A-5's external boundary assumes public GET access; whether it forwards HEAD or OPTIONS is not established by the app's response." Agrees with D-13 as now ruled and RESEARCH O-B13 (strict routing off: `/foo` and `/foo/` are the same). The last sentence is the honest limit. |
| 10 | Cite D-5, not a records commit | **PASS** | `7c3a775` is gone from 7.3 and 8.1 (grep of the new sections: no hit for "records `" or the hash). Both places now read "(D-5)". |
| 11 | For §16: key distribution, key strength, privacy law, deploying empties the store | **PASS** | 8.4 closing paragraph: "**For §16:** the operator must decide how the key reaches people who delete, choose a strong key as D-17 advises, consider personal-data duties, and be told that a restart-based deployment empties the store". One part of my N-2 is not in it (N-4 below). |

## 2. My defects from `check.md`, one by one

| Defect | Result | Where |
|---|---|---|
| M-1 (sections 5, 6, 17 on revoked tokens) | **PASS (S4's, checked because it decides whether 7.3 agrees)** | At `e6eb30a` the whole spec has no "never works again" or "stays dead" left. 7.3, 8.1, A-4 and D-5 now say the same: forgotten, could be drawn again, negligible, not zero. I did not review S4's wording; I only searched. |
| M-2 (limits on attempts) | **PASS** | Item 1. |
| F-2 (range written out) | **PASS** | Item 1. |
| F-3 (the app records nothing) | **PASS** | Item 4. |
| F-4 (body limit as a number) | **PASS in 7.3; not applied in the 8.1 `text` row** | The 8.1 `text` row still has no bound. The ruling item 1 asked only for 7.3. See S-2 (NOTE-level). |
| F-5 (operator rows) | **PASS** | Item 6. |
| F-6 (cannot ask without changing) | **PASS** | Item 5. |
| F-7 (fragment in log and 400 page; deleted is not erased) | **PASS** | Items 7 and 8. |
| F-8 (deletion model) | **PASS** | Item 8. |
| N-1 key distribution | **PASS** | Item 11. |
| N-2 small facts | **PASS in part** | Ids, restart and backup are in. "Old callers that delete without the key now get 401" is not in 8.4 (N-4). |
| N-3 `HEAD`/`OPTIONS`/slash | **PASS** | Item 9. |
| N-4 "may be sensitive" | **PASS** | Item 3. |
| N-5 privacy law to §16 | **PASS** | Item 11. |
| N-6 section 9 additions | **Not applied, and the ruling did not accept it** | Fine: not required for "not applicable". Section 9 is unchanged except the added "the user's calls, not yet reviewed". |
| N-7 D-16 wording | **PASS** | D-16 About now reads "does not match for any normal client either… Only a client that sent raw latin1 bytes could match it". |
| N-8 commit citations | **PASS** | Item 10. |
| D-1/D-16 warning text | **PASS** | D-1 now reads `notely: WORKSPACE_KEY is not set or is not usable (no leading or trailing spaces, printable ASCII only); deleting notes is disabled`. The same line is in SPEC 5.2, R-10 and the new R-68 and R-69 (lines 233, 239, 248 at `e6eb30a`), so the entries and the spec agree. |
| Sections 5 and 6 not in line with D-16 | **PASS (S4's)** | 5.2 step 1 (line 98), the rule list (line 218) and new R-68 and R-69 cover leading or trailing whitespace and non-ASCII keys. Not reviewed beyond a search. |

## 3. Did anything else in 7 to 9 move?

Word by word, the only changes outside the eleven items are these three, and one needs a correction.
1. **The table lost some citations of the user's document** (S-1). The `DELETE /notes/:id` row no longer cites `docs/product.md:8`; the list row no longer cites `docs/product.md:7,12`; the old needs column text "check before note lookup", "returns same live link on repeat" was shortened (the meaning is kept).
2. One sentence was dropped from the end of 7.3: "These are limits of the present scope, not assurances of safety." Harmless; the new last bullet says what the limits are.
3. The header "Operator / any caller holding the key and API access" was split into two columns, as item 6 asked.

Nothing else: sections 8.3 and 9 keep their first sentences; no number, status code or decision cite was changed apart from the ones above.

## 4. New defects

### SHOULD FIX

**S-1. Put back the citations of the user's document in the table.** SPEC 7.2 table, `DELETE /notes/:id` row, "What is needed" cell: now "One matching usable `X-Workspace-Key`; check before lookup (D-1, D-2, D-16)". And the list row: "…nonempty filter uses AND (A-3, user's call not yet reviewed; D-9)". The ruling did not ask for this, and the spec's own header says every requirement traces to the input. **Fix:** delete row: "…check before lookup (docs/product.md:8; D-1, D-2, D-16)"; list row: "(docs/product.md:7,12; A-3, user's call not yet reviewed; D-9)".

**S-2. 8.2 cites a check finding, not a source, for the malformed-JSON sentence.** "(DRIFT B04; s5check F-7)": a finding number in a review file is not a stable name in the specification. **Fix:** replace "s5check F-7" with "`tsf/checks/S5/s5check/key.md`, E2 (ran: Node 22's `JSON.parse` message quotes the start of the input); the parser and Express logger path reasoned from `body-parser/lib/types/json.js` and `express/lib/application.js:645–647`". Also add after it, "This is today's behaviour, kept by A-3" (the ruling item 7 says so; the freeze sentence is two sentences earlier). While there, give the 8.1 `text` row the bound (F-4's second half): "…without trimming, up to the 102,400-byte body limit (7.3)".

### NOTE

- **N-1.** A few bare cites of A-2, A-3 and A-5 remain (7.2: "If A-5 option 2 is chosen… (A-5; D-3)", the boundary paragraph "(A-5)", 7.3 "(A-5)", 8.2 "(A-5; D-13)" and "(A-5; §4 OUT-4)", 9 "(A-5; §4 OUT-4; RULES rule 3)"). The blanket sentence under the section 7 heading covers them, so the claim is not missing; they are only uneven. No change needed.
- **N-2.** Table cells say "No operator authority implied" for the roles that have none. "No" says the same without suggesting a doubt.
- **N-3.** 8.1: "The app stores no caller identity or IP address as a note field." The app stores no caller identity or address anywhere (`src/server.js` is 41 lines, read whole). "As a note field" is weaker than the fact. Say "anywhere".
- **N-4.** The 8.4 "For §16" paragraph does not carry one thing the release must say: callers and scripts that delete without a key will get 401 from the day of the upgrade (A1:12 asked for it, D-10 changes the test). Carry it to S6.
- **N-5.** Items 7 and 9 of the ruling rest on D-13 (`HEAD`, `OPTIONS` carry the headers) and on Opus's run; I did not rerun them. Whether a requirement in section 6 tests `OPTIONS` and `HEAD` on `/share/` I did not look.

## 5. Checked and not checked

Checked: the word-level comparison of sections 7 to 9 at both commits; all eleven ruling items and my defects against the new text; D-1, D-13, D-16, D-17, A-4 as written at `e6eb30a`; RESEARCH O-B10 and O-B13; `src/server.js:14, 19–20, 41`; `express/lib/application.js:645–647`; the spec search for stale "never works again", "stays dead", the old warning line, and D-16 coverage. Not checked: Opus's work; sections outside 7 to 9 beyond those searches; the product (never started); any deployment or boundary.
