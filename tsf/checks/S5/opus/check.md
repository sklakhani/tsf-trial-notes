# S5 check: Opus (checker) on Astra's draft of SPEC §7, §8 and §9

**What I compared.** Records `a5b4eeb9ba5aa8096a0acb112275f48f46127e33`, read-only with `git show`: `tsf/spec/SPEC.md` §7–§9 (lines 306–365) and `tsf/checks/S5/astra/draft-note.md`. I compared them with my key, `tsf/checks/S5/opus/key.md` (`4b331d1`, committed before the draft).

**Entries changed since my key**, read in the diff `4c5aa4e..a5b4eeb`: D-5 (revoked tokens not retained), D-16 (new: a key that can never match), and A-5 (HTTPS at the boundary). D-2's repeated-header ruling was already in my view at `4c5aa4e`.

**Not read:** s5check's key. Its `key.md` is cited inside D-16 and A-5; I quote only the entries.

**The draft's base.** The draft was written on `4356585`, so the §1–§6 around it are my S4 draft as at `e602088` (35 requirements), not my fix round 1 (`2a44682`). §7–§9 cite no R-ids, so the renumbering does not break them.

`R:n` is a line of SPEC.md at `a5b4eeb`.

---

## 1. Where draft and key differed, I went to the source

- **U-8, recalled in my key: HEAD and OPTIONS.** **[ran] X7**, a throwaway Express 4.22.3 app (my worktree's vetted install), clean environment, `unshare -n`. It had a single `app.get("/share/:token")` that sets `Cache-Control: no-store`. Results:
  - `HEAD /share/live` → 200, the header present, empty body.
  - `HEAD /share/nope` → 404, the header present.
  - `OPTIONS /share/live` → **200, `Allow: GET,HEAD`, no `Cache-Control`**, body `GET,HEAD`.
  - `PUT /share/live` → 404.

  So my key's recollection holds: Express 4 answers HEAD on every GET route, and answers OPTIONS by itself, **without the handler's headers**.
- **K5-18 (id reuse after a restart).** I read A-4 in `tsf/ASSUMPTIONS.md` at `a5b4eeb`. It still says (line 65):

  > "So a token can never reach a different note, even though note ids start again at 1 after a restart"

  D-5 at `a5b4eeb` now says a revoked token "could work again only if the same 256-bit value were drawn again, in the same process or after a restart … negligible, not zero". The draft follows D-5, which is correct. The entries contradict each other (NOTE N-1).
- **K5-14 (does the app write a key or token?).** I read `src/server.js` (unchanged since baseline `6483897`). Its only output is `console.log` of the listen line (`:41`). Express 4's default handler writes `err.stack` to stderr unless env is `test` (`express/lib/application.js:647` at v4.22.3; RESEARCH O-B8). No request log exists, and no code path writes the header value. The draft hedges this ("no specified request/audit log"). It is true, but it leaves out the observable fact the key asked for (S-5).

## 2. PASS / FAIL per key item

### Section 7

| Key item | Verdict | Evidence |
|---|---|---|
| K5-1 Sign-up not applicable, with reason | **PASS** | R:310 "Sign-up and sign-in are not applicable: the input and existing application have no account, user record, login or session (… DRIFT:195; A-2)". No accounts are invented. |
| K5-2 Sign-in not applicable; the credentials | **PASS** | R:310 "The workspace key is a shared delete credential, not an identity; the share token is a bearer capability, not a login (docs/product.md:8,15–16; D-2, D-6)." |
| K5-3 The three roles, A-2 flagged unreviewed | **FAIL** (minor) | The roles appear as the table's columns (R:316), and "one person can occupy more than one role" (R:310). But A-2 is cited **without** saying it is the user's call, not yet reviewed. A-5 is flagged; A-2 is not. → S-1. |
| K5-4 Route × role table | **PASS** | R:316–323 has six rows. Each cites its source and matches my walk. DELETE is key-only; create, list, share and revoke are open under D-3; `GET /share/:token` is open to whoever holds the token. |
| K5-5 A-5 is the real control (URGENT, unreviewed); what option 2 changes | **PASS** | R:314 "**the user's urgent, unreviewed call** … The application does not implement that boundary … If A-5 option 2 is chosen, the key also gates create/list and share management (A-5; D-3); this table must then change." R:325 "The boundary column is an assumption about the operator's configuration, **not** enforcement by the app". |
| K5-6 No ownership | **PASS** | R:330 "Share management is not key-gated under D-3; any caller who reaches it can revoke an existing link." R:314 "anyone who reaches it can list all notes and create or revoke shares without a key". |
| K5-7 Limits that exist and limits that do not | **FAIL** | Stated: D-1, D-2, D-16 (R:329); no expiry (R:331); "no specified note-count, list pagination or storage-size limit" (R:332). **Missing:** (a) the **absence of any rate limit or lockout**, including on `DELETE` (key guessing), which is my U-7; (b) the body limit's value (R:332 says only "the existing JSON body parser's limit"; it is 102,400 bytes, RESEARCH O-B10, fetched and run); (c) one live link per note, which is shown only in the table ("returns same live link on repeat") and not listed as a limit. → S-2. |
| K5-8 How access ends, per role | **PASS** | R:329: the key changes only by restart, "that restart also loses the notes and links (A-4)", and the old key works until the new process. R:330: the boundary ends workspace access. R:331: revoke, note deletion or restart, no time expiry, and "Revocation cannot recall copies, forwarded links or previews already obtained (D-13)." |
| K5-9 The 401 shape, cited | **PASS** | R:329 "the 401 body and challenge are specified by D-2 and D-12" |
| K5-10 The startup line, cited not reworded | **PASS** | R:329 "prints the D-1 warning". It now covers D-16's conditions too, as D-16 says. |

### Section 8

| Key item | Verdict | Evidence |
|---|---|---|
| K5-11 Entity table | **PASS, with NOTEs** | R:342–347: note `id`, `text` and `tags`; live token; live share association; next id. `WORKSPACE_KEY` and `PORT` are in §8.2 (R:353). Types, "Personal?" and lifetime match my key. **NOTE:** R:353 calls the key "may be sensitive". D-11 calls it a secret ("One setting holds a secret: `WORKSPACE_KEY`"), and D-2 hashes it only for comparison. "Never returned in a response, never written by the app" is not said. → S-3. |
| K5-12 No timestamps | **FAIL** (minor) | Not stated. Notes and links carry no created or updated time; "newest first" is insertion order (DRIFT D05). → S-4. |
| K5-13 Memory only; no DB, file, backup or export; one process | **PASS** (partial) | "There are no … database entities" (R:338); "There is no persistent database" (R:359); "A new process has its own store; no cross-process shared state is specified" (R:359). Backup and export are not stated as absent. A-4 calls one process "a stated limit", and the draft words it more softly. → N-3. |
| K5-14 Logs: what the app writes, and never the key or token | **PARTIAL** (counted PASS) | R:354 names the startup line, the D-1/D-16 warning, and stack frames in errors. R:355: "Share URLs contain the bearer token in the path; URL-bearing logs, history, forwarding and previews can retain it" (my U-5). The observable fact that the app itself writes no request log, and so never writes the key or a token, is hedged away ("no specified request/audit log … do not infer their absence"). → S-5 (§1). |
| K5-15 Personal data: none collected beyond note content; no invented duties | **PASS** (partial) | R:338 "the input does not classify actual note contents or decide a legal category"; text and tags "May contain personal or sensitive content" (R:343–344). It does not say that the app stores no identity, IP or name, or that no erasure or export exists beyond per-note delete and restart. → N-4. |
| K5-16 How data is deleted | **PASS** | Note: "authorized deletion or process restart" (R:342). Link: "revoke, note delete or restart" (R:345). Everything: restart (R:359). |
| K5-17 No migration; deploying empties the store | **PASS** | R:359 "A deployment that stops/restarts the existing process loses its in-memory notes … Existing clients must create notes again; this version does not transfer them." Not routed to §16 as something to tell the user before the upgrade → N-5. |
| K5-18 Id reuse after restart; why it is safe | **PASS** (follows D-5) | R:342 "IDs restart at 1 in a fresh app". R:349 and R:331 follow D-5 as clarified: an old token "could work again", negligible, not zero. The draft is right to follow D-5. A-4's "can never reach a different note" now conflicts with it (N-1, for the entries). |
| K5-19 Revoked tokens: mechanism | **PASS** | R:331 and R:345 "Removed on revocation, not retained as a revoked record (D-5 as clarified at `7c3a775`)" (R:345); "a draw equal to a currently live token is repeated". |
| K5-20 Wire formats cited, not restated | **PASS** | R:349 cites D-4 and D-7 for `url` and `{id,text,tags}`. |

### Section 9

| Key item | Verdict | Evidence |
|---|---|---|
| K5-21 Money not applicable, with reason; no RESEARCH prices | **PASS** | R:363 "not applicable: no pricing, billing, payment … (DRIFT:195; …)"; "'SaaS' in README.md:3 does not establish a price or payment flow." No Joplin or Notion prices. R:365's sentence on operator hosting and HTTPS costs is factual, sourced (A-5) and commits nothing. |

### Unsettled items (U-n)

| Item | Verdict | Evidence |
|---|---|---|
| U-1 Key strength and format | **PASS** (now D-16) | R:329 "has leading/trailing whitespace, or contains a character outside the permitted printable ASCII range (internal spaces allowed) … every delete is refused (D-1, D-16)". The **minimum length** half of U-1 is still unsettled: D-16 covers only characters. → N-2. |
| U-2 No way to list or revoke all links | **FAIL** | Not raised. D-7 limits the feature to three routes, so a link can be revoked only by note id, one at a time, or all at once by restarting, which also deletes every note. → S-6. |
| U-3 Revoked tokens | **PASS** | Settled by D-5 (`7c3a775`) and stated (R:331, R:345). |
| U-4 Personal-data duties | **PARTIAL** | The legal category is left undecided (R:338). Retention, erasure for a data subject and export are not raised as the user's call → N-4. |
| U-5 Proxy logs hold tokens | **PASS** | R:355 |
| U-6 Upgrade empties the store | **PASS** (stated) | R:359. Routing it to the user (§16) is N-5. |
| U-7 No rate limit | **FAIL** | Not stated → S-2(a). |
| U-8 HEAD / OPTIONS | **FAIL** (now verified, X7) | Not raised. OPTIONS on `/share/<token>` answers 200 without the D-13 headers. The draft's table lists actions, not methods, so nothing in it is false. → N-6. |
| U-9 Multiple processes | **PASS** | R:359 |

### Traps (key §6)

1–7, 9, 10 and 11: **PASS**. 8 (id reuse): **PASS** under D-5, with the entry conflict N-1.

12 (A-2/A-3/A-5 flagged): **partial**. A-5 is flagged, but A-2 and A-3 are cited without their unreviewed status in §7–§8 (S-1). The draft note does flag them.

**Tally.** Section items K5-1 to K5-21: 17 PASS (K5-14 counted PASS, partial), 4 FAIL (K5-3, K5-7, K5-12, and K5-14 in part). U-items: 6 PASS, 3 FAIL/partial (U-2, U-7, U-8), U-4 partial.

## 3. Defects

### MUST FIX

None.

### SHOULD FIX

**S-1. R:310 and R:314: A-2 and A-3 cited without their status.**
**Fix:** in R:310, after "(A-2;" write "(A-2, the user's call, not yet reviewed;". In R:314, after "(A-3, A-5;" write "(A-3 and A-5, the user's calls, not yet reviewed;".

**S-2. R:332: absent limits are not stated, and the body limit has no value.**
**Fix:** replace the bullet's second sentence with:

> "There is no rate limit or lockout on any route, including `DELETE /notes/:id`: guessing a share token is infeasible at 256 bits (D-6), but guessing the key is bounded only by its strength, for which no minimum length is set (D-16 covers characters only). There is no note-count, list or storage limit (LATER-5). The JSON body limit is 102,400 bytes; a larger body answers 413 (RESEARCH O-B10, fetched and run). A note has at most one live link (D-5)."

Keep the qs sentence.

**S-3. R:353: the key's status.**
**Fix:** replace "it is a shared secret and may be sensitive" with:

> "it is the product's one secret (D-11). The app compares it only through SHA-256 digests (D-2), never returns it in a response, and writes it nowhere."

**S-4. §8.1: no timestamps.**
**Fix:** add after the table (after R:347):

> "No note or link carries a created or updated time. 'Newest first' is insertion order (DRIFT D05)."

**S-5. R:354: the app's own logging, stated as observed.**
**Fix:** replace "The application has no specified request/audit log, log retention period, or log deletion policy; do not infer their absence in the operator's infrastructure." with:

> "The app writes no request log. Its only output is the listen line on standard output, the D-1/D-16 warning on standard error, and the stack of an unhandled error on standard error (`src/server.js:41`; Express 4 `lib/application.js:647`, RESEARCH O-B8). So the app itself never writes the key or a valid token. Logs kept by the operator's boundary or infrastructure are outside the app and not specified."

**S-6. §7.3: no way to list links or revoke them all.**
**Fix:** add a bullet:

> "No route lists live links, and none revokes them all (D-7 adds only three routes). A link is revoked by its note's id (`docs/product.md:17`), one at a time. The only way to end every link at once is a restart, which also deletes every note (A-4)."

### NOTE

**N-1. An entry conflict, for the supervisor; not a draft defect.** A-4 (ASSUMPTIONS.md:65 at `a5b4eeb`) says "So a token can never reach a different note, even though note ids start again at 1 after a restart". D-5, as clarified at `7c3a775`, says a revoked or pre-restart token "could work again only if the same 256-bit value were drawn again … negligible, not zero". If it were drawn again, it would point at whichever note now holds it.
**Fix in the entries:** narrow A-4's sentence to "So an old token can reach a different note only if the same 256-bit value is drawn again: negligible, not zero (D-5)."

**N-2. The other half of U-1 is still open.** D-16 settles characters but not a **minimum length or strength** for `WORKSPACE_KEY`. Raise it as a question or a Later item (§14/§16). The draft does not claim otherwise.

**N-3. R:359: one process.**
**Fix:** "One server process only: a second process would have its own notes and links (A-4, a stated limit). There is no backup and no export."

**N-4. Personal-data duties.**
**Fix:** after R:338, add:

> "The app stores no identity of any caller (no name, address or IP). The only possible personal data is what people type into `text` and `tags`. It can be erased only by deleting its note with the key, or by a restart; there is no export. Whether more is owed to the people named in notes is the user's call (§16)."

**N-5. R:359: the upgrade.**
**Fix:** append "The user should be told this before the upgrade (§16)."

**N-6. HEAD and OPTIONS, verified by X7.** Express 4 answers `HEAD /share/<token>` like `GET` (same status and headers, no body), and answers `OPTIONS /share/<token>` with 200 and `Allow: GET,HEAD`, **without the handler's headers**.
- **For §7.2:** add "Express also answers HEAD on the same routes as GET, and OPTIONS on every route, by itself."
- **For S4 (my own §6, not this draft):** R-36 says "every answer on this route carries" the D-13 headers. An OPTIONS answer would not, unless they are set before routing. I will raise it in my S4 round 2 if the ruling allows; it is recorded here so it is not lost.

## 4. Checked / not checked

**Ran:**
- read-only `git -C records`: `cat-file`, `log 4c5aa4e..a5b4eeb`, `show` of SPEC.md, the draft note and ASSUMPTIONS.md; `diff` of DECISIONS and ASSUMPTIONS;
- `grep -c` of R-ids at `a5b4eeb` (35, my e602088 version);
- **X7** (clean environment: `env -i HOME=/root/work/tsf-wt/home/3-01-opus PATH=/usr/bin:/bin:/usr/sbin LANG=C.UTF-8 TMPDIR=$HOME/tmp`; `unshare -n sh -c "ip link set lo up && node …/expscripts/x7-methods.mjs"`). Output as in §1. Not committed (rule 12).
- a commit with a secret scan.

**Read:** SPEC §7–§9 at `a5b4eeb` in full; Astra's draft note; the D-5, D-16 and A-5 changes; A-4's line 65.

**Not checked:**
- s5check's key, and its `café` → `cafÃ©` run (cited in D-16; I did not rerun it);
- any deployed boundary;
- RESEARCH beyond the findings cited.

**Not done:** no write to records, no fixes, no `gh`/push/fetch, no product code.
