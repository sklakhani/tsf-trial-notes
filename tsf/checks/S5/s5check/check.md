# S5 check (s5check, step 2): Astra's draft of sections 7, 8, 9 against my key

Draft: records commit `a5b4eeb9ba5aa8096a0acb112275f48f46127e33`, `tsf/spec/SPEC.md` lines 484 to 527 (sections 7, 8, 9), and `tsf/checks/S5/astra/draft-note.md`, read in `/root/work/tsf-wt/records` (read only). Key: `tsf/checks/S5/s5check/key.md`, commit `d86816a`. Entries re-read at records: D-2, D-5, D-16, A-5. I did not read Opus's key. I did not open any other file under `tsf/checks/` of the records worktree (so "S4 ruling 1 item 9", which 7.1 cites, I could not verify).

**Verdict: the draft is sound on the money, accounts, HTTPS and key-rotation points, and honest about what it did not check. It fails my key in several places: two MUST FIX (a real contradiction with sections 5, 6, 17 on revoked tokens; no statement about attempts at the key) and six SHOULD FIX (no statement that the app records nothing, no number for the body limit, no operator rows, the "is a note shared?" trap, the body fragment in the log, the deletion model). None needs a change of decision except one wording problem in D-1/D-16 (item 1 below). Nothing in the draft is invented.**

## What I ran and what I reasoned

- **Ran (nothing new this step).** My two throwaway results from step 1 (E1 header trimming and latin1; E2 `JSON.parse` message) stand, plain Node 22.24.0, clean environment, loopback-only namespace.
- **Read, not run:** `body-parser/lib/types/json.js` and `express/lib/application.js` from another worktree's installed `node_modules` (`/root/work/tsf-wt/w/3-01-opus/node_modules`), to see what happens to a malformed-JSON error. Read only; I ran nothing from it; I did not check that its versions equal the locked ones (body-parser 1.20.9, Express 4.22.3). It shows: `json.js:96–99` passes `e.message` (which on Node 22 includes a piece of the body, my E2) into the error's `message` and `stack`; `application.js:645–647` `logerror` writes `err.stack` to standard error unless the environment is `test`, and `application.js:171` hands it to every error the final handler sees. So a fragment of a note's text reaches standard error on a malformed body. **Reasoned from source, not run.**
- **Not verified:** the draft's citation "S4 ruling 1 item 9" (it lives under `tsf/checks/`); whether any deployment exists; the product itself (no `node_modules/` in my worktree; I did not install).

## 1. PASS or FAIL per key item

### Section 7 (key 1.x)

| Key item | Result | Where, and why |
|---|---|---|
| 1.1 Sign-up and sign-in not applicable, with the reason; the key and token are not identities; no invented session | **PASS** | 7.1: "Sign-up and sign-in are not applicable: the input and existing application have no account…"; "The workspace key is a shared delete credential, not an identity; the share token is a bearer capability, not a login". The `DRIFT:195` cite is right (line 195 is the "READ:" paragraph that says it). |
| 1.1 The three things that stand in for access (boundary, key, token) | **PASS** | 7.1 and the 7.2 lead-in name all three. |
| 1.2 Table of roles against actions | **PASS with gaps** | 7.2 has three columns (workspace caller, operator / key holder, link reader) and six route rows; each row names what the application needs. It is correct on every cell I could compare with D-1, D-2, D-3, D-5, D-7, D-8, D-16. Gaps are F-5, F-6 below. |
| 1.2 Key holder separate from operator | **PASS, partly** | The column "Operator / any caller holding the key and API access" does recognise a key holder who is not the operator, and 7.1 says one person can hold several roles. But the operator's own actions (start, set the key, restart to rotate, build the boundary) are in no row, so the column mixes two roles. F-5. |
| 1.2 Every `✘` for link reader and outsider depends on A-5; the table must say so, and say it changes under A-5 option 2 | **PASS** | 7.2 lead-in: "This table assumes A-5 option 1, which is the user's urgent, unreviewed call… If the whole API is reachable from outside, anyone… can list all notes and create or revoke shares without a key… If A-5 option 2 is chosen… this table must then change." Last paragraph of 7.2 repeats "an assumption… not enforcement by the app". |
| 1.2 No role can edit a note; no role can see who did what | **FAIL (second half)** | No line says notes cannot be edited (no update route; DRIFT B12). No line in section 7 says nothing records who did what (F-3). |
| 1.2 `HEAD` and `OPTIONS`, unknown routes | **FAIL (low)** | Not mentioned. My key marks `HEAD`/`OPTIONS` as reasoned only. NOTE N-3. |
| 1.3 Limits: body size | **FAIL (partly)** | 7.3 last bullet says "beyond the existing JSON body parser's limit", with no number. RESEARCH O-B10 gives 100 kb (ran: 102,400 bytes ok, 102,401 bytes 413). F-4. |
| 1.3 Limits: notes held, list size, `tags` over 1000 | **PASS** | 7.3 last bullet: "no specified note-count, list pagination or storage-size limit… qs truncates over 1000 parameters in the observed case". RESEARCH O-B9 (1001 → 1000, ran) agrees. |
| 1.3 Limits: attempts at the key, rate, key length, lockout | **FAIL** | Nowhere in section 7. The reader is left to assume some throttling. M-2. |
| 1.3 Limits: links per note, link lifetime, reads | **PASS, partly** | One live link per note and no expiry are stated (7.2, 7.3). "No limit on reads of a link" is not. Minor; covered by M-2. |
| 1.4 How access ends: key (restart, empties the store, no overlap, cannot cut one person) | **PASS** | 7.3 first bullet: "Changing the key requires restart (D-2); that restart also loses the notes and links (A-4). A holder of the old key loses delete access once the new process runs with a different valid key; the app cannot revoke one person's copy independently." |
| 1.4 How access ends: workspace caller (the boundary) | **PASS** | 7.3 second bullet. |
| 1.4 How access ends: link reader (revoke, note deleted, restart; no expiry) | **PASS** | 7.3 third bullet, with D-5's narrowing. |
| 1.4 Copies are never recalled | **PASS** | 7.3: "Revocation cannot recall copies, forwarded links or previews already obtained (D-13)"; 8.2 repeats. |
| 4.1 How the key reaches the people who delete is not settled | **PASS (acknowledged), NOTE** | Recognised only as "one person's copy" (7.3). The draft neither settles it nor records it as a question; it is an operator step for section 16. N-1. |
| 4.2 A key that can never match (spaces, non-ASCII) | **PASS** | 7.3 first bullet states D-16's rule; 7.2 says "nonempty usable `WORKSPACE_KEY`". Two follow-ups: F-2 (the range is not written out in the section) and D-16 wording (item 1 below). |
| 4.3 HTTPS | **PASS** | 7.2 lead-in: "the public may reach only `GET /share/<token>` over HTTPS. The application does not implement that boundary; the existing listener serves HTTP." 8.2 and 9 repeat. Follows A-5 as changed. |
| 4.4 The boundary is the only control and is circular | **PASS** | 7.3 "There is no account-level access control or built-in public/private network separation"; 7.2 last paragraph. |
| 4.5 "Is it shared?" cannot be asked without changing the answer; no list of live links | **FAIL** | Not in 7 or 8. F-6. |
| 4.6 No audit trail | **FAIL in 7; hedged in 8** | See F-3. |
| 4.7 Rotation destroys data | **PASS** | As 1.4. |

### Section 8 (key 2.x)

| Key item | Result | Where, and why |
|---|---|---|
| 2.1 Entities: Note (`id`, `text`, `tags`), Share link (token, association), Workspace key | **PASS** | 8.1 table has the three note fields, the live token, the association, and the next-id counter; 8.2 has the key. Types, personal or not, lifetime and end are in every row. |
| 2.1 No user, account, session, payment, database entity | **PASS** | 8.1 first sentence. |
| 2.1 No author, owner, timestamp, shared flag, IP; no request log | **FAIL** | Absent. The draft says "no specified request/audit log" (8.2), which is weaker than the fact: `src/server.js` is 41 lines and writes only the startup line and Express's default error output. F-3. |
| 2.1 `text`: the 100 kb bound; stored untrimmed | **FAIL (bound), PASS (untrimmed)** | 8.1 `text` row says "original nonblank text is kept without trimming" (correct: `src/server.js:11,14`), and gives no size bound. F-4. |
| 2.1 `tags`: coerced to text, lowercased, duplicates and empty string kept, default `[]`, not an array gives 500 | **PASS** | 8.1 `tags` row; B05 is covered in 8.2. |
| 2.1 `id`: sequential from 1, restart resets, never reused in a process, gaps from failed `POST` | **PASS, partly** | 8.1 `id` and next-id rows. "Never reused in a process" and "a failed `POST` still takes an id" (`src/server.js:14`: `id: nextId++` is evaluated before `tags.map` throws) are missing. NOTE N-2. |
| 2.1 Token: 43 characters base64url, 32 random bytes, a bearer secret, in memory, removed on revoke | **PASS** | 8.1 token row. Correctly follows D-5 as changed (revoked tokens not retained). |
| 2.1 Association both ways (token to note, note to token) | **PASS** | The draft leaves the structure to the builder ("Data structure beyond D-6's in-memory map is not specified") and requires one live link per note. That is enough and does not invent. |
| 2.1 Key: a secret, in the process environment, never written or logged | **PASS, with NOTE** | 8.2 first bullet. It says "may be sensitive"; D-11 calls the key "the only secret". N-4. |
| 2.1 What the process writes outside memory (startup line, warning, error text) | **PASS** | 8.2 second bullet. |
| 2.1 Fragment of a note's text can reach standard error and the 400 page (my E2; source read above) | **FAIL (SHOULD)** | 8.2 mentions stack frames and server paths only. F-7. |
| 2.2 Personal data: none structured; free text and tags unscreened; a link publishes it to people outside | **PASS, partly** | 8.1 intro: "'Personal?' … means the value can contain or expose personal information depending on use; the input does not classify actual note contents or decide a legal category". Does not say "no structured personal data at all", which follows from F-3's statement. Covered there. |
| 2.2 Boundary logs hold the token and callers' addresses | **PASS** | 8.2 third bullet: "Share URLs contain the bearer token in the path; URL-bearing logs, history, forwarding and previews can retain it or note content outside the app". |
| 2.3 How long kept: until delete or restart, no expiry, no backup | **PASS, partly** | Each 8.1 row says until deletion or restart; the token row says no timer expiry. "No backup, a crash loses everything" is not said (a restart is, 8.3). N-2. |
| 2.3 How deleted: by id with the key, ends the link; no bulk delete, no export, no delete by person; the only delete-everything is a restart | **FAIL (partly)** | "Authorized deletion" appears. The absence of bulk delete, export and find-by-person is not stated. F-8. |
| 2.3 "Deleted" is not "erased": memory not overwritten, standard-error fragments, boundary logs, previews | **FAIL (partly)** | The boundary and previews are covered (8.2). The text-in-memory and standard-error parts are not (see F-7). |
| 2.3 Whether privacy law applies is the user's fact | **NOTE** | Not in 8, and 8 is right not to decide it. It must reach section 16 when S5's tail or S8 drafts it. N-5. |
| 2.4 Migration: nothing to migrate, a deploy is a restart that empties the store, ids restart, clients must re-create | **PASS** | 8.3. It also says there are no existing F3 links and does not promise anything about unexamined deployments. Missing (NOTE N-2): that old callers who delete without the key will now get 401, and that outside references to old ids break. Those are release steps (section 16), not data. |

### Section 9 (key 3)

| Key item | Result | Where, and why |
|---|---|---|
| Not applicable, with the reason | **PASS** | 9 first paragraph, with the `DRIFT:195` and code cites. |
| "SaaS" is not a price | **PASS** | "'SaaS' in README.md:3 does not establish a price or payment flow." |
| No amount, plan or provider invented | **PASS** | "the input gives no provider, price or cost allocation". |
| The boundary, HTTPS and hosting fall on the user, the factory buys nothing | **PASS** | 9 second paragraph, with A-5, OUT-4, rule 3. |
| Unbounded memory and traffic as a cost risk; what would make the section apply | **FAIL (NOTE)** | Not said. The risk is in LATER-5 and section 14. N-6. |

## 2. Where my key was wrong, and what I did about it

- **Key 4.2, D-16, "never matches" for non-ASCII.** My key said a key with a non-ASCII character fails because the header arrives as latin1 bytes of the UTF-8. That holds for any client that sends UTF-8, which is every normal client. But for a character from U+0080 to U+00FF (for example `é`), a client that sends the single latin1 byte `E9` would produce the same string as the setting, because Node decodes the header as latin1 and the environment as UTF-8. So "never matches" in D-16's About is slightly too strong: it is "does not match for any ordinary client, and cannot match at all outside U+00FF". D-16 chose to treat such a key as unusable anyway, and that is still right (fails closed, one rule, easy to explain). Only the wording in the About needs fixing. N-7. I did not run this; I reasoned it from E1 (the header bytes are decoded as latin1) and from Node's environment decoding.
- **Key 1.2, `HEAD`/`OPTIONS`.** Left as reasoned; the draft's silence on it is fine for a section about people and credentials. Down-graded to a NOTE.

## 3. Defects

### MUST FIX

**M-1. Sections 5, 6 and 17 contradict section 7.3, 8.1 and D-5 on what "revoked" means.**
- Section 7.3, third bullet (SPEC line 503): "The server remembers only live tokens: a revoked token is removed and forgotten. If the same 256-bit value is drawn again later, the old link could work again, in the same process or after restart".
- Section 8.1 token row and its closing paragraph say the same.
- D-5 as ruled: "It could work again only if the same 256-bit value were drawn again, in the same process or after a restart".
- But SPEC line 171 (5.4): "Within one server process, a revoked token never works again."
- SPEC line 331 (section 6, under R-28): "Within one process, a revoked token never works again."
- SPEC line 568 (glossary, **Revoke**): "Within one server process, the token never works again."
- And R-28's title "the old one stays dead" (SPEC line 314) and 5.3 step 7 (line 157) say the same.
- Why it matters: after the freeze, one part of the spec promises a thing another part says is only probable. A test written from R-28 or line 171 asserts something the design does not guarantee; a reader of section 17 is told the stronger thing.
- **Fix.** Replace the three sentences with D-5's wording. Line 171: "A revoked token is forgotten, so it answers 404; it could work again only if the same 256-bit value were drawn again, in this process or after a restart: negligible, not zero (D-5)." Line 331: the same sentence. Line 568: "`DELETE /notes/:id/share`. The server forgets the token; it could only work again if the same 256-bit value were drawn again (`docs/product.md:17`; D-5)". R-28's title: "Sharing again after revoking gives a new link; the old one answers 404." R-28.1 and R-14.1 keep their tests (`GET u` is 404 straight after), because a test cannot check an event of probability 2^-256. Line 157: "the old one answers 404".
- Place: the splice that follows S5 (sections 5, 6, 17 belong to S4 and are being fixed in the same round), or the stage that closes the draft, whichever takes the final text.

**M-2. Section 7.3 does not say that there is no limit on attempts at the key (and no minimum key length, lockout, rate limit or log of failures).** My key 1.3 and 4.2.
- Where: SPEC 7.3 (lines 501–506): the limits it lists are notes, pagination, storage and `tags` truncation only.
- Why: the key is the only guard on delete (D-11). A reader of the table would assume some brake on guessing. There is none (`src/server.js` has no counter, no delay; D-2's comparison is constant-time but unlimited). Task S5 names "limits" as a required content of section 7.
- **Fix.** Add a bullet to 7.3: "There is no limit on wrong keys: no lockout, no delay, no rate limit, no count and no log of failed attempts (the comparison is constant-time, D-2, but not slowed). There is no minimum key length. The guard is only as strong as the key the operator chooses. Rate limits and a minimum length are not built this cycle (A-3)." Add it to the Later list (LATER row) if the supervisor wants it recorded: "a rate limit on wrong keys" (this is a new item for section 4.3, flagged here, not added by me).

### SHOULD FIX

**F-2. 7.3 says "the permitted printable ASCII range" without writing it.** SPEC line 501. D-16 gives it: 0x21–0x7E, with spaces allowed only between. **Fix:** "…contains any character outside printable ASCII (`!` to `~`, with spaces allowed only between two such characters; D-16)…". A reader of section 7 should not have to open D-16 to learn what an operator may type.

**F-3. Section 7 does not say that nothing records who did anything, and section 8 says only "no specified request/audit log".** Key 4.6 and 2.1.
- Where: 8.2 second bullet, "The application has no specified request/audit log, log retention period, or log deletion policy; do not infer their absence in the operator's infrastructure." Fact: `src/server.js:3–41` has no request logging at all; the only output is the startup line (line 41), the D-1/D-16 warning, and Express's default error output.
- **Fix, 8.2:** "The application writes no request log. It records no caller, address, time or action: nothing records who created, listed, deleted, shared, revoked or read a note. A note has no author, owner, timestamp or share flag. Whether the operator's infrastructure logs more is not known (do not infer its absence)." **Fix, 7.3:** add "No audit trail: after a deletion, a leak or a revoked link, nothing in the application says who did it or when."
- Why: both a privacy fact (the app keeps no data about callers) and an access limit (it cannot be investigated).

**F-4. The body limit is never given as a number.** 7.3 last bullet and 8.1 `text` row. RESEARCH O-B10: default `100kb`; ran: 102,400 bytes ok, 102,401 bytes gives 413. **Fix:** in 7.3 "The JSON body is limited to 100 kb (102,400 bytes; a larger one answers 413, RESEARCH O-B10); that also bounds one note's text and tags together". In the 8.1 `text` row add "up to the 100 kb body limit".

**F-5. The operator has no rows in 7.2.** The table is "Access by route". The operator's own actions are the ones that end or move access: start with `WORKSPACE_KEY` and `PORT`, build the boundary, rotate the key by restart. Task S5 asks for "every role against everything it may do". **Fix:** split the middle column into "Key holder" and "Operator", and add rows: "Start, stop, restart the server; set `PORT`, `WORKSPACE_KEY`" (operator only), "Build the boundary and choose what is public" (operator only; the factory builds none, OUT-4), "Rotate the key" (operator only; by restart; empties the store, A-4). Add a one-line row or sentence that no role can edit a note (no update route, DRIFT B12) and that any other path answers an HTML 404 (DRIFT B12).

**F-6. Nothing says how to learn whether a note is shared, or how to find every link.** Key 4.5. `GET /notes` shows no share state (D-7: the note is still `{id,text,tags}`); `POST /notes/:id/share` creates a link when there is none (D-5); `DELETE /notes/:id/share` revokes one when there is one (D-8). So the only two ways to ask change the answer, and nothing lists live links. **Fix:** add to 7.3, third bullet, after the revocation sentence: "There is no way to ask whether a note is shared without changing it (`POST` creates a link, `DELETE` revokes one), and no list of live links. To end all links the operator revokes note by note or restarts the server."

**F-7. A fragment of a note's text can land in standard error and in the 400 page.** Key 2.1, 4.9. Source read (not run): body-parser passes the `JSON.parse` message into the error (`json.js:96–99`); Express's `logerror` writes `err.stack` to standard error unless the environment is `test` (`application.js:645–647`); the Node 22 `JSON.parse` message includes a piece of the input (my E2: `Unexpected token 'm', "{"text": my secret "... is not valid JSON`). The draft's 8.2 mentions only stack frames and server paths. **Fix, 8.2 second bullet, after "…and logs in the observed environment":** "A request body that is not valid JSON produces an error message that quotes the first characters of the body, and that message is written to standard error and returned in the 400 page (reasoned from the Express and body-parser source and Node 22's message, not run in this product; DRIFT B04). So a few characters of a note's text can appear in the operator's log. Where standard error goes, and for how long, is the operator's." Also the "deleted is not erased" point: add to 8.1 `text` row or 8.2: "Deleting makes a note unreachable through the API; the app does not overwrite its text in memory, and copies in swap, dumps, the operator's logs or a reader's browser are not touched."

**F-8. The deletion model is not stated in one place.** Key 2.3. **Fix, add to 8.3 or a new 8.4 "Deleting":** "One note is deleted at a time, by id, with the key; that also removes its link (D-8). There is no bulk delete, no delete by person or by text, no export, and no search except by tag. The only way to remove everything is to restart the server. There is no backup: a crash or a deployment loses all data (A-4)."

### NOTE

- **N-1. Key distribution.** How the key reaches the people who delete is not settled and not recorded as a question. It is an operator step for section 16 ("what only the user can do"): who holds it, and that one shared secret means no per-person revocation (the draft already says so). Check it appears there.
- **N-2. Small facts missing from 8.1 and 8.3.** Ids are never reused within a process; a failed `POST` (500 on non-array `tags`) takes an id first, so gaps appear (`src/server.js:14`, DRIFT B05). After a restart anything outside the product that stored an id points at a different note or none. Old callers that `DELETE` without a key now get 401; that is a release step for section 16. No backup.
- **N-3. `HEAD`, `OPTIONS`, trailing slash, `/SHARE/…`.** Reasoned only; leave to section 11 or the Builder.
- **N-4. 8.2 first bullet:** "a shared secret and may be sensitive". D-11 says the key is the only secret. Say "is a secret".
- **N-5. Privacy law.** Whether notes hold personal data under any law, and so what the user owes anyone, is a fact only the user has. 8 is right not to decide it. It must reach section 16 and the risks.
- **N-6. Section 9:** add one sentence that memory and traffic are unbounded (LATER-5), so a metered host can produce a bill the user cannot cap, and one that accounts and plans (A-2 option 2) are what would make money apply. Neither is required for "not applicable".
- **N-7. D-16 About wording.** "A key with characters outside printable ASCII never matches either": it fails for every ordinary client; for U+0080 to U+00FF a client sending single latin1 bytes could match. Change to "does not match for any normal client". The decision stands.
- **N-8. 7.3 and 8.1 cite "records `7c3a775`" (a commit hash) for D-5's clarification.** The entry itself now carries the text ("narrowed 2026-12-11… revoked tokens not retained, ruled 2026-12-11 at Astra's S5 question"). A specification should cite D-5, not a commit of the records branch. Fix: delete "as clarified at records `7c3a775`" and "as clarified at `7c3a775`", both places.

### One more, about the decision, not the draft

**D-1/D-16 warning text is wrong for a key that is set.** SHOULD FIX, supervisor's call (D-1 says it was ruled at Q3).
- D-16 says a key with surrounding spaces or non-ASCII characters gets "the same warning line as D-1": `notely: WORKSPACE_KEY is not set; deleting notes is disabled`. For an operator who did set a key, "is not set" is false and sends them looking for a missing variable, which is the confusion D-16 is meant to remove.
- **Fix.** One line for all three cases: `notely: WORKSPACE_KEY is not set or is not usable (no leading or trailing spaces, printable ASCII only); deleting notes is disabled`. Change D-1 Chosen, D-16 Chosen ("with the same warning line" becomes "with this warning line"), SPEC 5.2 step 1 (line 98), R-10.1 and its twins, and 7.3. Only if the supervisor prefers two lines (one for unset, one for unusable), say "exactly one line" in R-10 accordingly.

## 4. Sections 5 and 6 are not yet in line with D-16

SPEC line 98 (5.2 step 1: "`WORKSPACE_KEY` is unset or empty"), line 217 (the rule list: "answers 401 if `WORKSPACE_KEY` is unset or empty (D-1)") and R-10.1 (line 234: "unset or empty") do not mention D-16, and no requirement tests a key with surrounding spaces or non-ASCII characters. So 7.3 describes behaviour no requirement or test pins. **SHOULD FIX when the next splice changes sections 5 and 6:** add 5.2 step 1 "…or has leading or trailing spaces or characters outside printable ASCII (D-16)", extend R-10 with two cases (`WORKSPACE_KEY=" k"` and `WORKSPACE_KEY="é"`: startup line written, every delete 401), and a case that `WORKSPACE_KEY="a b"` with the header `a b` deletes. Section 7 stays as it is.

## 5. What was checked and not checked

- **Checked:** every key item above against SPEC lines 484–527 by reading; D-2, D-5, D-16, A-5 in the records worktree; SPEC lines 98, 157, 171, 217, 234, 314, 331, 503, 568 for the cross-section points; `DRIFT:195` (line 195 is the paragraph that says "no statement or code about payment, accounts or sign-in exists"); RESEARCH O-B5 (header trimming, ran), O-B9 (1000 cut, ran), O-B10 (100 kb, ran); `src/server.js` lines 1–16 for the id counter order; the Express and body-parser source for the error path.
- **Not checked:** the product itself (never started by me); a boundary or a deployment; whether S4 ruling 1 item 9 says what 7.1 cites; Opus's key and checks (not read, by instruction); sections 10 to 16, which are stubs.
