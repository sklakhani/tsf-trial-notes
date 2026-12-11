# S5 answer key: Opus (checker)

**When.** Written **before** seeing any S5 draft. Astra drafts S5; I have not opened `tsf/checks/S4/` or `tsf/checks/S5/`, except to write this file.

**Inputs.**
- My S4 draft at `b7bfce9`: `tsf/spec/SPEC.md` §§1, 2, 4, 5, 6, 17 and `tsf/spec/TRACE.md`.
- `README.md`, `docs/product.md`, `src/server.js`, `tsf/spec/DRIFT.md`.
- From records `e602088`, read-only:
  - `tsf/spec/RESEARCH.md` (as checked in my S3 delta rounds);
  - `tsf/DECISIONS.md` (D-1 to D-15) and `tsf/ASSUMPTIONS.md` (A-1 to A-6). `git diff e949248 e602088` on these two files is empty, so they are as I read them for the S4 rulings.

**What S5 writes.** §7 accounts and access, §8 data, §9 money.

**How this key is used.** Each item is **K5-n**, so the comparison can mark PASS or FAIL. Items marked **U-n** are things the flows imply but no entry settles. A correct draft raises each U-n, or cites an entry for it; it must never state one as decided.

**Labels.** Anything marked *[recalled]* is from memory, not fetched or run today, and is a hint only.

---

## 1. Walk: what each flow step and requirement needs allowed, stores, and charges

| Flow step / requirement | Route | Who must be allowed (source) | What it stores or changes | Charge |
|---|---|---|---|---|
| §5.2 step 1, R-4, R-5 | start the process | Operator: whoever controls the host and its environment (A-2). Not an HTTP permission. | Reads `WORKSPACE_KEY` and `PORT` from the environment (`src/server.js:40`; D-1). Writes the startup lines to stdout/stderr (D-1). | none |
| §5.2 step 2 | the boundary | Operator (A-5). Outside the code (OUT-4). | Nothing in the app | none |
| §5.2 step 3, R-1 to R-7 | `DELETE /notes/:id` | The key holder only (`docs/product.md:8`; D-1, D-2, D-12) | Removes one note (`src/server.js:32`), and its live link (D-8). Stores nothing new. | none |
| §5.2 steps 4–5 | rotate or lose the key | Operator (D-2: "change the setting and restart") | **Restart: every note and link is lost** (A-4; `README.md:11`) | none |
| §5.3 step 1, R-23 | `POST /notes` | Anyone who reaches the API (DRIFT B14, kept by A-3; inside the A-5 boundary) | Adds a note: `id`, `text`, `tags`; increments `nextId` | none |
| §5.3 steps 2–3, R-8, R-9, R-24 | `GET /notes[?tags=]` | Anyone who reaches the API (B14; A-3) | Nothing (a read) | none |
| §5.3 step 4, R-10, R-11, R-15, R-16 | `POST /notes/:id/share` | Anyone who reaches the API (D-3 option A, which "follows A-5") | Adds a token→note link (one live per note, D-5); 32 random bytes (D-6) | none |
| §5.3 step 6, R-14, R-16 | `DELETE /notes/:id/share` | Anyone who reaches the API (D-3) | Removes the live link (D-8) | none |
| §5.4, R-12, R-13, R-18 to R-22 | `GET /share/:token` | Anyone holding the token. It is the **only** route public under A-5. | Nothing (a read) | none |
| R-17 | `DELETE /notes/:id` → link | Key holder | Removes the note's link with the note (D-8) | none |
| R-21 | restart | Operator | Both stores are empty (A-4) | none |
| R-26 | document change | Ticket after the gate (rule 15) | n/a | none |

## 2. Section 7: accounts and access. A correct draft must contain

- **K5-1. Sign-up: not applicable.** Reason: there are no accounts. The input contains "no statement or code about payment, accounts or sign-in" (`tsf/spec/DRIFT.md:195`); A-2 (the user's call, not reviewed); SPEC OUT-1. It must not invent accounts, users or invitations.
- **K5-2. Sign-in: not applicable.** There is no session. The only credentials are:
  - the workspace key, sent per request in `X-Workspace-Key`, only on `DELETE /notes/:id` (`docs/product.md:8`);
  - the token in a share URL (`docs/product.md:15`; D-4, D-6).

  Each is compared as D-2 and D-6 say. No cookies, no login route.
- **K5-3. Roles.** Exactly the three of A-2 / SPEC §2: workspace caller, operator, link reader, cited to A-2, with A-2 flagged as **the user's call, not reviewed**. "Workspace caller" and "operator" are distinguished only by holding the key (SPEC §2).
- **K5-4. A route × role permission table** that matches §1 above. In particular:
  - `DELETE /notes/:id` is key-only;
  - create, list, filter, share and revoke are open to whoever reaches the API (B14 under A-3; D-3);
  - `GET /share/:token` is open to whoever holds the token.

  Each cell needs a source.
- **K5-5. The real access control for the open routes is A-5's boundary, not the code.** The draft must say:
  - that A-5 is **URGENT and the user's call, not reviewed**;
  - what changes if the user chooses A-5 option 2. Create and list need the key (LATER-2 / R-28); under D-3, share and revoke also take the key; the "workspace caller" role collapses into the operator.
- **K5-6. No ownership.** There is no per-note owner and no per-link creator. Any caller who reaches the API may:
  - share any note;
  - revoke any note's link, including one someone else created and sent (D-3, "Risk of A");
  - read every note through `GET /notes`.

  This must be stated as a limit, not left implicit.
- **K5-7. Limits that exist:**
  - JSON body ≤ 100kb, else 413 (RESEARCH O-B10, run and fetched);
  - at most one live link per note (D-5);
  - delete refused entirely while the key is unset or empty (D-1);
  - a repeated, empty or wrong header → 401 (D-2).

  **Limits that do not exist**, to be stated as absent, not invented:
  - no rate limit on any route;
  - no cap on notes (LATER-5);
  - no expiry of links (D-6; LATER-8).
- **K5-8. How access ends, per role:**
  - **Operator / key:** only by changing `WORKSPACE_KEY` and restarting (D-2). The consequence must be stated: a restart deletes every note and link (A-4). A leaked key works until that restart. There is no way to revoke a key without losing the data.
  - **Workspace caller:** only by the operator's boundary (A-5). The app holds no per-caller state to revoke.
  - **Link reader:** on revoke (`DELETE /notes/:id/share`; R-14), on note deletion (D-8; R-17), or on restart (A-4; R-21). Never by time (D-6). Copies, previews and forwarded links cannot be recalled (D-13; RESEARCH: Discord #1663, Slack link expander, ChatGPT "Anyone who can access a link can also forward it").
- **K5-9. The 401 shape.** It is `{"error": "unauthorized"}` plus `WWW-Authenticate: Workspace-Key realm="notely"` (D-2, D-12), checked before the note lookup (D-2). This may be cited to §6, not restated.
- **K5-10. The startup line with no key** (D-1): stderr, `notely: WORKSPACE_KEY is not set; deleting notes is disabled`. Cited, not reworded.

## 3. Section 8: data. A correct draft must contain

**K5-11. An entity table.** For each entity: fields, type, personal or not, lifetime, how it ends. At minimum:

| Entity | Field | Type | Personal? | Lifetime | How it ends |
|---|---|---|---|---|---|
| Note | `id` | integer (JSON number), process-local, sequential from 1, never reused within one process, **starts again at 1 after a restart** (`src/server.js:7,14`; DRIFT B09) | no | process | delete, or restart |
| Note | `text` | string; non-blank (`src/server.js:11`); stored **untrimmed**, as received (DRIFT B02); length bounded only by the 100kb body limit (O-B10) | **may contain personal data**: free text the product cannot inspect (DRIFT B14's "notes may contain personal data") | until deleted or restart | `DELETE /notes/:id` with key (`splice`, `src/server.js:32`), or restart |
| Note | `tags` | array of strings; each passed through `String()` and lowercased; duplicates kept; `""` allowed (DRIFT B06; `docs/product.md:11`) | may be personal (free text) | as the note | as the note |
| Share link | `token` | string, 43 chars base64url from 32 random bytes (D-6) | **a secret capability**, not personal itself; it grants the note's text | until revoke, note deletion or restart (D-5, D-8, A-4) | `DELETE /notes/:id/share`, or `DELETE /notes/:id`, or restart |
| Share link | note id | integer, read with `Number()` (D-8) | no | as the token | as the token |
| Counter | `nextId` | integer | no | process | restart (resets to 1) |
| Setting | `WORKSPACE_KEY` | string from the environment; **a secret** (D-11); hashed (SHA-256) only for comparison (D-2); never returned, never logged | secret, not personal | the process environment | operator changes it; restart |
| Setting | `PORT` | digits (`src/server.js:40`) | no | process | restart |

- **K5-12. No timestamps.** Notes carry no created or updated time. "Newest first" is insertion order (DRIFT D05). Links carry no created time either, which is consistent with "no expiry" (D-6).
- **K5-13. Where data lives.** In process memory only (`README.md:11`; A-4). There is:
  - no database, no file and no backup;
  - no export;
  - one process only: a second process has its own data (A-4, "a stated limit").
- **K5-14. Logs.** The app writes only:
  - the startup line(s) (`src/server.js:41`; D-1);
  - stack traces to stderr on unhandled errors (Express logerror unless env is `test`, `express/lib/application.js:647` at v4.22.3, fetched in S3; RESEARCH O-B8).

  The app has **no request log**, so it never writes the key or a token. The draft must not claim more. It must flag that a reverse proxy at the boundary (A-5) may log share URLs, token included (RESEARCH, S26 capability URLs: "They appear within application logs … and in browser history"). See U-5.
- **K5-15. Personal data.** The product collects no identity: no names, emails or IP addresses are stored. The only possible personal data is whatever people type into `text` and `tags`. State that:
  - the product cannot know what notes contain;
  - deletion is per note (key holder) or by restart;
  - no other erasure or export exists.

  Do not invent GDPR or other legal obligations: the input says nothing.
- **K5-16. How data is deleted.**
  - A note: `DELETE /notes/:id` with the key. It is removed from the in-memory array, and its link goes with it (D-8).
  - A link: revoke, note deletion, or restart.
  - Everything: restart.
  - There is no soft delete and no undo.
- **K5-17. Migration.** **None**, because nothing survives a restart (`README.md:11`; A-4). The draft must state the consequence: **deploying this version restarts the process and so empties the store, losing every existing note**, exactly as any restart does today. That is a fact to tell the user before the upgrade (§16). See U-6.
- **K5-18. Restart and id reuse.**
  - After a restart, ids start again at 1 (B09).
  - Links die in the same restart (A-4).
  - So an old token can never reach a new note with a reused id (A-4 "Chosen").
- **K5-19. Revoked tokens.** D-5: "A revoked token never works again." The draft must say how that holds: is the token removed from the map, or remembered? If removed, the guarantee rests on 256-bit randomness making re-issue negligible (D-6). See U-3.
- **K5-20. Wire formats** are as §6 states, and may be cited, not restated:
  - `{id, text, tags}`;
  - `{"url": "/share/<token>"}`;
  - `{"error": "<text>"}` with "text required", "not found", "unauthorized".

## 4. Section 9: money

- **K5-21. Not applicable, with the reason.** There is no payment, price, plan or billing in the input: "no statement or code about payment, accounts or sign-in" (`tsf/spec/DRIFT.md:195`). "SaaS" in `README.md:3` does not establish billing (DRIFT M02: "hosted SaaS … undefined"). It must not cite the Joplin or Notion prices in RESEARCH as relevant: they are irrelevant (my S3 check, D-N2). Optionally, RULES rule 4: the factory spends no money and adds no paid service. No new paid dependency (rule 17).

## 5. Things the flows imply but no entry settles (U-n)

The draft must raise each of these, or cite an entry. It must not state any as decided.

- **U-1. Strength and format of `WORKSPACE_KEY`.** D-1 requires only "non-empty". Unsettled:
  - **A minimum length or entropy.** Brute force against `DELETE` is bounded only by key strength, since there is no rate limit (U-7).
  - **Characters.** Node trims surrounding whitespace from header values (RESEARCH O-B5, ran: `"   k   "` arrived as `"k"`). So a `WORKSPACE_KEY` with leading or trailing spaces can never be matched, and silently disables deleting. *[recalled]* Node decodes header bytes as latin1, so a non-ASCII key may never match a UTF-8 environment value under D-2's hashing, depending on how the code encodes each side.

  The S5 draft should propose a rule (printable ASCII, no surrounding spaces, a minimum length) as a question, not a fact.
- **U-2. No way to list live links, or to revoke all of them except by restart.** Revocation needs the note id (`docs/product.md:17`). No route lists links (D-7: no route beyond the three). An operator who fears a leak can only revoke note by note, or restart (which loses the data).
- **U-3. Revoked tokens remembered or not** (K5-19). D-5 states the outcome but not the mechanism.
- **U-4. Personal data duties.** Retention ("until delete or restart"), erasure (only per note, with the key; nothing for a person whose data is in a note) and export (none). None is in an entry. They are the user's call if the product will hold personal data (§16).
- **U-5. Proxy and access logs at the boundary hold tokens in the path.** D-13 covers caches, Referer and crawlers, not logs. This belongs in the operator's written steps (A-5; §16).
- **U-6. Upgrading empties the store.** It follows from A-4 and README:11, but no entry tells the user before deployment. It belongs in §16.
- **U-7. No rate limit or lockout on any route**, including `DELETE` (key guessing) and `GET /share/:token`. Token guessing is infeasible at 256 bits (D-6); key guessing is not, if the key is weak (U-1). No entry and no Later item covers it.
- **U-8. HEAD and OPTIONS.** *[recalled, unverified]* Express 4 answers `HEAD` on every `GET` route, and answers `OPTIONS` automatically with an `Allow` list. So `HEAD /share/<token>` reveals 200 versus 404 like `GET`. That is harmless, but the "routes" list in §7 should not claim only the three methods exist. Whether D-13's headers are on a `HEAD` response is not settled.
- **U-9. Multiple processes.** A-4 names it as a limit. §8 should repeat it, because data and links are per process.

## 6. Traps a careless S5 draft would fall into

1. Inventing accounts, users, owners, sign-in, sessions or invitations (K5-1 to K5-3).
2. Saying data is persisted, backed up, exported or migrated (K5-13, K5-17).
3. Missing that a deploy or restart wipes every note: the operator's key rotation and the upgrade itself (K5-8, K5-17, U-6).
4. Treating the open routes as protected by the code. Only `DELETE /notes/:id` is; the rest rely on A-5 (K5-5).
5. Missing "no ownership": anyone can revoke anyone's link (K5-6).
6. Inventing rate limits, key-strength rules, expiry or audit logs as decided (K5-7, U-1, U-7).
7. Calling note text "not personal", or inventing legal duties (K5-15).
8. Missing id reuse after a restart and why it is safe (K5-18).
9. Claiming the app logs requests, or never logs anything at all (K5-14).
10. Section 9 with prices from RESEARCH, or "TBD" with no reason (K5-21).
11. Restating §6's wire formats instead of citing them (K5-20; the stage prompt prefers citing).
12. Presenting A-2, A-3 and A-5 as settled instead of as the user's calls not yet reviewed (K5-3, K5-5).

## 7. What I checked and what I did not

**Ran:**
- read-only git on records: `cat-file`, `log e949248..e602088`, `diff --stat` and `diff` on DECISIONS, ASSUMPTIONS and RESEARCH (empty for the entries), `show e602088:tsf/spec/RESEARCH.md` (grep only);
- `git log -1` in my worktree;
- `ls tsf/checks/S5` (absent) before writing this file;
- a commit with a secret scan.

**Read:** the inputs listed at the top, as already in this run's context. I re-read none of them in full for this key.

**Recalled, unverified:**
- Node's latin1 decoding of header bytes (U-1);
- Express 4 auto-`HEAD` and `OPTIONS` (U-8).

**Not opened:** `tsf/checks/S4/`, `tsf/checks/S5/` (beyond creating this file), any other `key.md`.

**Not done:** no fetch, no experiment, no product code, no `gh`/push.
