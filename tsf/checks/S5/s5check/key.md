# S5 answer key (s5check, step 1) — sections 7, 8, 9 of the notely specification

Written before I saw any S5 draft. Worktree `/root/work/tsf-wt/w/3-09-s5check`, branch `tsf/w/3-09-s5check`, base `e602088`.

## 0. What I read, what I ran, what I could not verify

- **READ (whole):** `README.md`, `docs/product.md`, `src/server.js`, `test/notes.test.js`, `tsf/source/2026-12-10-run2-A1-answer.md`, `tsf/spec/SPEC.md` (sections 1, 2, 4, 5, 6, 17; the rest are stubs), `tsf/DECISIONS.md` D-1..D-15, `tsf/ASSUMPTIONS.md` A-1..A-6, `tsf/spec/DRIFT.md` (all rows, in the lines I could see: M, D, C, B rows, the coverage tables, the "not checked" list), `tsf/RULES.md`. `tsf/spec/RESEARCH.md`: I read its headings and searched it (personal data, retention, payment, price, TLS, body limit); I did **not** read all 68 KB. I did not open `tsf/checks/`, and `tsf/spec/TRACE.md` I did not read.
- **RAN (new, by me):** one throwaway script in `/root/work/tsf-wt/home/3-09-s5check/tmp/exp/e1.mjs`, outside the repo, plain Node v22.24.0 with no repo code and no dependency, `env -i` clean environment, inside `unshare -n` with loopback only (RULES 5.2, 5.3). Not committed. Two results, used in section 5 below:
  - **E1.** Node's HTTP server, sent raw `X-Workspace-Key:   abc  ` (spaces before and after), hands the handler `"abc"` (hex `616263`): leading and trailing spaces are removed. Sent the UTF-8 bytes of `café`, it hands the handler `"cafÃ©"` (hex `636166c3a9`), so a header value does not round-trip non-ASCII text. Sent an empty value, it hands `""`.
  - **E2.** On this Node, `JSON.parse('{"text": my secret diary entry about Jane Doe}')` throws a message that contains a piece of the input: `Unexpected token 'm', "{"text": my secret "... is not valid JSON`.
- **REASONED, not run** (marked "reasoned" below): anything about what Express 4 does on `HEAD`, `OPTIONS` and a trailing slash; whether Express writes a 400 `SyntaxError` to standard error; JS memory not being wiped on delete; the product's behaviour with a key containing spaces (E1 shows the header side only; I did not run the product, because `node_modules/` is absent and I did not install: the install needs the network and was not needed to settle these).
- **NOT verifiable by me:** whether a live notely deployment exists now (the input does not say); where the server will run; what the user wants for personal data and for any country's law; whether the user's "SaaS" means they will charge (nothing in the input says so).

## 1. Section 7 — accounts and access

### 1.1 The shape of the answer

The input has no accounts, no sign-up, no sign-in, no sessions, no passwords, no users table (`tsf/spec/DRIFT.md:195`; A-2 option 1; OUT-1). Section 7 must say each of these **is not applicable and why**, then name the **only three things that stand in for access**:

1. **Where you can reach the server from** (the operator's boundary, A-5). For creating, listing, filtering, creating and revoking links, this is the **only** control. It is outside the code.
2. **The workspace key** (`WORKSPACE_KEY`, header `X-Workspace-Key`): one shared secret, one use (delete a note).
3. **The share token**: one secret per live link, one use (read one note).

So the draft must treat "sign-up" and "sign-in" as: sign-up n/a; sign-in n/a; "what you send": nothing / the key / the token. If the draft invents a session, a login route, a user or an account, that is an invention (rule 13).

### 1.2 Roles, and every role against everything it may do

Roles I expect (the S4 draft's three, plus the two I think the flows force). The check is whether the draft separates 4 and 5 or says why not.

| # | Role | Who |
|---|---|---|
| R1 | **Workspace caller** | Reaches the API inside the boundary. No key. |
| R2 | **Key holder** | A workspace caller who also knows `WORKSPACE_KEY`. Not necessarily the operator (see 5.1). |
| R3 | **Operator** | Runs the process, sets `PORT` and `WORKSPACE_KEY`, builds the boundary, restarts. |
| R4 | **Link reader** | Anyone holding a live `/share/<token>`: the person it was sent to, anyone it was forwarded to, and a chat bot that expands it (RESEARCH, "Link expansion"). |
| R5 | **Outsider** | Holds nothing and (under A-5) cannot reach the server. Without the boundary, an outsider **is** a workspace caller. |

Actions (every route the product answers, plus the process-level ones). `✔` may, `✘` may not (with the answer it gets), `—` not applicable.

| Action | R1 workspace caller | R2 key holder | R3 operator | R4 link reader | R5 outsider |
|---|---|---|---|---|---|
| Create a note `POST /notes` | ✔ (201; 400 blank text; 413 over ~100 KiB; 500 on non-array `tags`) | ✔ | ✔ | ✘ boundary stops it (A-5) | ✘ boundary; without it ✔ |
| List / filter `GET /notes[?tags=]` (returns every note, no limit) | ✔ | ✔ | ✔ | ✘ boundary; without it ✔ (**the token then protects nothing**, A-5) | ✘ boundary; without it ✔ |
| Delete a note `DELETE /notes/:id` | ✘ 401 + `WWW-Authenticate`, nothing deleted | ✔ 204 (404 if no such note); also ends that note's link | ✔ if holds the key | ✘ | ✘ |
| Create or fetch a link `POST /notes/:id/share` (D-3 A: no key) | ✔ 201 new / 200 same url; 404 no note | ✔ | ✔ | ✘ boundary; without it ✔ (and the id is in the shared note, D-7) | ✘ boundary; without it ✔ |
| Revoke a link `DELETE /notes/:id/share` (D-3 A: no key) | ✔ 204; 404 no note or no live link | ✔ | ✔ | ✘ same as above | ✘ same |
| Read the shared note `GET /share/:token` | ✔ (it is just a route) | ✔ | ✔ | ✔ **only the one note**, 200 `{id,text,tags}`; any other token 404 | ✘ needs a token |
| Know the key / send it | ✘ | ✔ | ✔ | ✘ | ✘ |
| Start, stop, restart; set `PORT`, `WORKSPACE_KEY` | ✘ | ✘ | ✔ | ✘ | ✘ |
| Build the boundary; choose what is public | ✘ | ✘ | ✔ (the factory builds none: OUT-4) | ✘ | ✘ |
| Rotate the key | ✘ | ✘ | ✔ **by restart, which empties the store** | ✘ | ✘ |
| Any other path (`GET /`, `GET /notes/1`, `PUT`) | HTML 404 "Cannot …" (B12) | same | same | same, if reachable | same |
| `HEAD` / `OPTIONS` on the routes above | reasoned: Express 4 answers `HEAD` for any `GET` route and `OPTIONS` with `Allow` for any route. The link reader's reachable set is therefore `GET`, `HEAD`, `OPTIONS` on `/share/<token>` | | | | |

What the table must also show, and I expect it to be stated, not left implied:
- **Every `✘` in the R4 and R5 columns is conditional on A-5.** The table needs a second reading ("no boundary") or a clear line that the whole table is "under A-5 option 1". If A-5 moves to option 2 (user's call, URGENT, not yet reviewed), the columns for R1 change (list, create, links need the key).
- **No role can edit a note.** There is no update route (B12). Notes are immutable after creation; only deletion changes them. So a link always shows the note as created.
- **No role can see who did what.** No identity is recorded for any action (section 5.4 of this key).
- **A link reader cannot revoke, list, or reach the key.** True by the routes, but the shared note shows `id`, and `POST|DELETE /notes/:id/share` takes only an id: so if the boundary is missing a reader can revoke or re-create any link. That is the A-5 failure again, not a new one.

### 1.3 Limits (the task says "limits")

Section 7 should list each, saying "none" where there is none. A spec that omits a limit leaves the reader unsure whether it was thought about.

| Limit | What the code and the entries give | Source |
|---|---|---|
| Size of one request | `express.json()` default, 100 kb: 102,401 bytes gave 413 | `src/server.js:5`; RESEARCH O-B10 |
| Length of note text, number or length of tags | none of its own; bounded only by the 100 kb body | B07, D02 |
| Number of notes held | **none** (LATER-5, R-31) | B17 |
| Size of the `GET /notes` answer | **none**: all notes | B17 |
| Live links | one per note (D-5), so never more than the notes | D-5 |
| Reads of a link; time a link lives | **none**; no expiry (D-6); lives until revoked, note deleted, restart | D-6, A-4 |
| Attempts at the key | **none**: no lockout, no delay, no count, no log. Wrong keys are answered 401 as fast as the server can | not in any entry |
| Rate of any request | **none** | not in any entry |
| Length or strength of the key | **none**: any non-empty string starts the server happily (see 5.2) | D-1 |
| Repeated `tags=` parameters | more than 1000 are silently cut (LATER-6) | RESEARCH O-B9 |
| Processes | one: a second process has its own notes, links and key | A-4 |

### 1.4 How access ends (every credential, every way)

| Access | Ends when | Does the holder find out | What it costs |
|---|---|---|---|
| A workspace caller's reach | the operator changes the boundary (remove from VPN, proxy allow-list, firewall). The product has no list of callers to edit | no | outside the product |
| The workspace key | the operator sets a new value **and restarts**; the old key stops at once, no overlap | no | **every note and every link is lost** (A-4; `README.md:11`) |
| A person leaving who knew the key | the same as above; there is one shared key, so no way to cut one person off | no | same |
| A leaked key | same; until then the holder can delete any note (cannot read anything more than a workspace caller can) | no | same |
| A share link | `DELETE /notes/:id/share`; or the note is deleted with the key; or restart | reader sees only 404, cannot tell which cause (D-14) | none |
| Copies of a link or its content | **never**: previews, caches, forwards, a copied note text (D-13; RESEARCH "Link expansion", Discord #1663) | — | a limit to state, not to promise |
| An account | n/a: there is none (5.1) | — | — |
| Everything at once | restart or crash | — | all data |

## 2. Section 8 — data

### 2.1 Entities and fields

The product keeps **three things** and holds **no others**. Section 8 should also **say** it holds none of: user, account, session, password, email, name, phone, address, IP address, timestamp, author, owner, audit log, payment record, invoice, file, image. (The input has none: DRIFT:195; code `src/server.js` reads and writes only the fields below.)

**Entity 1 — Note** (in the process, an array; `src/server.js:6–7, 14–15`).

| Field | Type | Rule today | Personal? | Lifetime and end |
|---|---|---|---|---|
| `id` | integer (JS number) | from a counter that starts at 1 for each process, up by one on each `POST /notes`, **taken before the tags are checked**, so a failed `POST` (500) uses an id and leaves a gap (reasoned from line 14; DRIFT B05 says "failed requests consumed IDs"). Never reused inside a process; starts again at 1 after a restart (B09). Shown to the link reader (D-7) | no, but it is a handle on a record that may be personal; it also tells a reader roughly how many notes were created | with its note |
| `text` | string | non-empty after trimming spaces; **stored untrimmed**; no maximum except the 100 kb body; any characters | **unknown, assume it can be**: free text from any caller; the product cannot tell. It may name anyone | until `DELETE` with the key, or the process ends |
| `tags` | array of strings | absent → `[]`; each item turned into text and lowercased (`1` → `"1"`, `true` → `"true"`, `null` item → `"null"`, a nested array → `"x,y"`); duplicates and the empty string kept (B06); a tag that contains a comma can never be matched by `?tags=` (the filter splits on commas); not an array → 500 | same: free text labels, can hold names | with its note |
| (absent) | — | **no** `createdAt`, owner, author, shared flag. Order is insertion order; "newest first" is a reverse of the array (D05). A reader who wants "age" has nothing | — | — |

**Entity 2 — Share link** (new; in the process, same memory as the notes; D-4 to D-8, A-4).

| Field | Type | Rule | Personal? | Lifetime and end |
|---|---|---|---|---|
| `token` | string, 43 characters of base64url | 32 random bytes from `crypto.randomBytes` (D-6); looked up as the exact string issued, never decoded | **no, but a secret**: it is a capability. Whoever has it reads a note that may be personal | until revoked, its note deleted, or the process ends; no expiry |
| `noteId` (or a reference to the note) | integer | the note it opens. Must be found both ways: token → note (to read) and note → token (D-5, to return the same url and to revoke by note id) | as `id` | with the token |
| `url` | string | **not stored**: the path `/share/<token>`, built when answered (D-4) | as `token` | — |
| (absent) | — | no `createdAt`, no expiry, no creator, no read count, no last-read. So nothing records who made it or who read it, and a later "expire after N days" (R-34) needs a new field | — | — |

State the revoked case: nothing needs to be kept for a revoked token. It is removed; it "never works again" because tokens are 256 random bits and never issued twice (D-5, D-6). A draft that keeps a list of revoked tokens is not wrong, but it holds more than the entries say.

**Entity 3 — Workspace key** (configuration, not data the app stores).

| Field | Type | Rule | Personal? | Lifetime and end |
|---|---|---|---|---|
| `WORKSPACE_KEY` | string, from the process environment | secret; compared only through SHA-256 digests with `timingSafeEqual` (D-2); never written by the app, never in a response, never in the log line (D-1's line names the variable, not the value) | no | the life of the process; a new value needs a restart |

**Transient (held for one request, kept nowhere by the app):** the `X-Workspace-Key` value, request bodies, the caller's address and headers, the two digests. The app writes **no access log**.

**What the process writes outside memory:** standard output `notely on :<port>` (line 41); standard error: the D-1 warning line, and the default error handler's text for any error (a 500 stack with server paths, a 413 `PayloadTooLargeError`, RESEARCH O-B10; and, **reasoned, not run**, a 400 for malformed JSON). **E2** shows the message of a malformed-JSON error carries a piece of the body, so a fragment of a note's text can land in standard error and in that 400 page. Where standard error goes (a file, a service journal) is the operator's, and the spec should say its lifetime is theirs.

### 2.2 What is personal, in one place

- **Structured personal data: none.** No name, email, phone, address, IP, account, timestamp or identifier of a person is a field of anything the product stores.
- **Unstructured: `text` and `tags` can hold anything, including data about people who never asked to be in it.** The product neither looks nor limits. This is the only place personal data enters. The spec should say so plainly, and who is responsible for what a note holds (the person who writes it, the operator who runs the service). The input does not say.
- **A share link publishes that unstructured data to people the workspace does not control**, with no log of who read it (no read record) and no way to recall copies.
- **Secrets, which are not personal data but are the product's whole security:** the key and the tokens.
- **Operator data the product leaks:** a 500 page shows absolute server paths, which can include the operator's account name (B05). Kept by the freeze (LATER-1).
- **Copies the app does not control:** the boundary's own access log will hold the token in the URL (`GET /share/<token>`), the callers' IP addresses, and may hold the key header if it logs headers; browsers keep the URL in history; chat services keep previews. Section 8 should name these as outside the product and say the spec does not set their retention.

### 2.3 How long kept, and how deleted

- **Kept:** a note until it is deleted or the process ends; a link until it is revoked, its note is deleted, or the process ends. **No automatic expiry for either.** If the operator never restarts, they last indefinitely. There is **no backup and no copy**: a crash, a deploy or an out-of-memory kill loses everything. So "kept" is "best effort until the next restart", and the spec should not promise more.
- **Deleted:** one note at a time, by id, by a key holder (`DELETE /notes/:id`). That also removes its link (D-8, R-17). **No bulk delete**, **no delete by person or by text**, **no export**, **no search except by tag**. To find every note about one person, a caller reads `GET /notes` whole and looks. **The only delete-everything is a restart.**
- **What "deleted" means:** the note and its link can no longer be reached through the API. The text is not overwritten; JavaScript frees it when the garbage collector chooses (reasoned). A swap file, core dump, host snapshot or standard-error fragment (2.1) may still hold it. Copies made by link readers are not recalled.
- **No notice** is given to anyone: not the sender of a link, not the reader whose link now answers 404.
- **Whether notes hold the personal data of people under any privacy law (and which), and so whether the user owes anyone access, correction or erasure, is a fact only the user has.** The input says nothing; the spec cannot decide it (rule 13). It belongs in section 16 ("what only the user can do") and in the risks, not as a promise in section 8.

### 2.4 Migration of existing data

What I expect section 8 to say, with its reason:

- **The shape of a note does not change** (still `{id, text, tags}`), so no stored note needs converting. The link is new and starts empty.
- **There is nothing to migrate from**: the store is in memory and "resets on restart" (`README.md:11`). Deploying the change means starting a new process; **every existing note is gone at that moment**. Say it aloud: it is today's behaviour, but this release makes the operator do a restart on purpose.
- **If the operator wants the old notes**, the only way is to read `GET /notes` before the restart and `POST` each again afterwards, oldest first (to keep the order). **The ids will be new** (they start at 1 again; anything outside that refers to an old id breaks). Tags are kept; nothing else (there is no timestamp to keep).
- **What needs doing outside the data:** callers and scripts that `DELETE` without a key will get 401 from the day it is deployed (that is the user's request, A1:12). A server started without `WORKSPACE_KEY` runs but cannot delete (D-1). Both go in section 16 and the release steps. The existing test changes (D-10).
- **Whether a live deployment exists is not known** (not in the input). If none exists, say "nothing is deployed that holds data to migrate; unverified".
- **No database, no migration script, no schema, no rollback**: the old version restarted has an empty store too. Rolling back loses the links (they never existed there) and any notes made since the deploy.
- **A later move to a store that survives a restart** (OUT-3) is the point at which a real migration (from empty, plus a `shares` store) and a retention rule would be needed; it is not this cycle.

## 3. Section 9 — money

**Expected: not applicable, with the reason, and a short list of what costs something to someone.**

- **No path of money exists in the product.** Nothing in the input mentions price, plan, subscription, payment, invoice, refund, quota tied to payment, free or paid tier, trial, or billing; no code reads or writes any of it; there are no external services and no secret except the key (`README.md:11`; M07, M08; DRIFT:195, "no statement or code about payment, accounts or sign-in exists"). No role is "customer" or "payer" (no accounts, A-2). Walking each flow in section 5: signing up, creating, listing, filtering, deleting, sharing, reading, revoking, rotating the key — **none charges anything and none is limited by money**.
- **The word "SaaS" (`README.md:3`) is not a statement about charging.** The spec must not read a price or a plan into it. I expect a line saying that, and that charging would be a new scope (accounts, A-2 option 2, OUT-1).
- **Amounts the spec must not invent:** no price, no currency, no quota, no free tier, no cost per link. (Prior art in RESEARCH — Joplin Cloud sells publishing, €2.99 per month — is prior art only; it is not a requirement here.)
- **Money the cycle spends:** none. RULES rule 4: no purchase, no paid resource, no sign-up, no key. All new code uses built-in `node:crypto` (D-6): **no dependency, so no licence fee** (rule 17).
- **Costs that fall on the user, which a section 9 reader may expect to see named, not priced:**
  1. **Hosting** the one process (not in the input; the factory deploys nothing, rule 3).
  2. **The boundary** (A-5): a reverse proxy, firewall or private network, and **TLS** for the public path. This is infrastructure the user has to provide, and the specification newly requires it. The spec should say it may cost money and that the factory cannot buy or set it up.
  3. **Memory and traffic are unbounded**: anyone who can reach the API can fill memory with notes, and any link reader can fetch without limit (1.3). On metered hosting this is a bill the user cannot cap. This is LATER-5, and "denial of wallet" is the money face of it.
- **What would make section 9 applicable:** accounts and plans (A-2 option 2), a hosted offering that charges, or a quota. Then every path (who pays, when, what happens on failure, refunds, tax) would need its own section; none is drafted now.

## 4. What I expect the flows to need that the entries do not settle

Ordered by how much it matters for 7, 8, 9. Each is where a draft has to say something, or record a question, or the factory's section 7/8 claims more than the entries support.

### 4.1 Who holds the key is not settled, and the roles split on it

SPEC section 2 says workspace caller and operator "may be the same person; the difference is only whether they hold the key", and that the operator "Runs the server process, sets `WORKSPACE_KEY`". But the people who delete notes are the people who keep notes, not necessarily the person who runs the process. So there is a fourth role (key holder) and **nothing says how the key reaches them, how many may hold it, or that it is one shared secret** with no way to tell holders apart or to cut one off short of a restart that erases the store. `docs/product.md:8` says only "the header".

### 4.2 What a working key looks like is not settled (I ran this: E1)

D-1 handles "unset or empty". It does not handle a key that can never match:
- **A key with a leading or trailing space** (or a newline from a file): Node removes the spaces from the header (E1), so the sent key never equals the setting. The server starts, prints no warning (the key is not empty), and **deleting silently never works**. Reasoned from E1, product not run.
- **A key with a non-ASCII character**: the header arrives as latin1 bytes of the UTF-8 (E1: `cafÃ©`), and the setting is UTF-8, so the digests differ. Same silent result.
- **A one-character key** works and has no minimum; there is **no lockout, rate limit or log** (1.3), so the online guess rate is the server's speed. The comparison is constant-time (D-2); the guard is only as strong as the key.
- The spec should state, for the operator, what a key may contain (printable ASCII, no leading or trailing space), a minimum length, and that it is sent only over a protected path, **or** record that it chose not to (a decision or an assumption, not silence).

### 4.3 Transport security appears nowhere

No entry (`grep -i` for tls, https, cleartext across SPEC, DECISIONS, ASSUMPTIONS: no hit) says the key header and the share token travel over HTTPS. The server speaks plain HTTP only (`listen(port)`). The key is a header and the token is in the URL; on a plain-HTTP path both can be read by anyone on the way. A-5's boundary is a reverse proxy, which is where TLS would go, but A-5 does not say so. It is a duty of the boundary and belongs in section 7 (how the credentials are carried) and section 16.

### 4.4 One boundary, with no authentication of its own, is the only control for most rows

For create, list, filter, create link and revoke link, "access" is "can reach the server". What the boundary is, how people are added and removed, and who is let through is **not defined by the product and not by the entries**. The spec can only say what the boundary must do. Section 7's "who is a workspace caller" is therefore circular ("whoever the boundary lets in"). Say so, rather than let the role table sound like the product enforces it.

### 4.5 Whether a note is shared cannot be learned without changing it

`GET /notes` shows no share state (the note shape does not change, D-7). `POST /notes/:id/share` **creates a link when there is none**; `DELETE /notes/:id/share` **revokes one when there is one**. So the only ways to ask "is note 5 shared?" are the two that change the answer. Nothing lists live links. To find and revoke every link, a caller must `DELETE` each id and read the 404s, or restart. The entries do not mention it. It decides what the operator can do when a link has leaked.

### 4.6 There is no record of anything

No log of create, delete, share, revoke, read, or failed key (1.3, 2.1). Good for privacy: nothing about callers is kept. Bad for access: after a leak or a wrong delete, nothing says who or when. Section 7 should state "no audit trail" as a stated limit, and section 8 "no access log" as a stated fact. If either is a surprise to the user, that is a decision for the user, not for the draft.

### 4.7 A key rotation destroys the data

The only way to end a leaked or departed holder's key is a restart, which loses every note. In practice an operator facing a leak chooses between keeping the notes and ending the key. The draft says it (5.2 step 4) but should say, in section 7, that **this is the only way** and what it implies for how often anyone will really rotate. There is no overlap period and no second key.

### 4.8 The reader's view contains more than the text

D-7 keeps `id` and `tags` in the shared view. `tags` are free text and can be internal ("private", a name). The `id` shows the note's place in a sequence, which (with the boundary missing) is the handle for the revoke and create routes. Section 8 should list exactly what the link reader receives: `id`, `text`, `tags`, plus the headers, and that tags are not screened.

### 4.9 Delete is not erase

See 2.3: swap, core dumps, fragments of a body in standard error (E2, reasoned for the log), the boundary's log with the token, previews and caches. Section 8's "how deleted" must not say "erased" or "gone" without those exceptions.

### 4.10 Personal-data status and any law that applies are unknown

Input silent. A fact only the user has. Not for the draft to decide (rule 13, rule 20). It may say what the product does (holds nothing structured; free text unscreened; no export; no delete-by-person) and park the rest.

### 4.11 A restart rewrites every id

After a restart a new note 1 exists. A link sent before cannot reach it (A-4 settles this). What the entries do not say is that **anything outside the product that stored an id** (a script, a bookmark, a chat message "see note 7") now points at a different note or none. Worth one sentence in migration and in the glossary of "id".

### 4.12 Smaller things a careful draft will either note or leave open

- `GET /share/<token>/` (trailing slash) and `/SHARE/<token>` reach the route (R-18.3 covers the case, not the slash; reasoned). A boundary that allows only one spelling is fine; one that allows the route by pattern must not allow more.
- `HEAD` and `OPTIONS` are answered on the share route (reasoned).
- The 401 asks the caller for a scheme (`Workspace-Key`) that no browser or library implements: no browser prompt appears. Fine; it is the RFC's duty (D-12). The role table should not suggest a login prompt.
- The product sets no CORS headers, so a web page on another origin cannot read the API's answers; a link opened by navigation still shows the JSON (reasoned).
- The share answer is JSON, not a page: the person who is sent a link sees raw JSON in the browser (D-7). It is a choice of D-7, but the section 2 role description says "a person"; say what they see.
- `X-Powered-By: Express` is sent by all routes, the share route included (R-25.2 says "any `/notes` response"; the share route is not covered; reasoned).
- Unique-token collisions: 256 random bits; ignore, but the lookup is a map keyed by the exact string, so no collision handling is needed.
- Id counter overflow: not reachable (2^53).

## 5. How I will compare, in step 2

For each of sections 7, 8 and 9 of the draft I will check:

1. **Completeness against this key**: every role in 1.2 and every action in its table has an answer; every limit in 1.3; every ending in 1.4; every field in 2.1 with type, personal or not, lifetime, end; the retention, deletion and migration points in 2.3, 2.4; the money walk in section 3.
2. **Invention**: any field, entity, status code, route, limit, role, price or policy that is not in the input, the code or an entry, and not marked as a decision or assumption (rule 13).
3. **Contradiction** with the entries: especially D-3 (no key on links), D-1 (fail closed), D-5 (one link per note), D-7 (`{id,text,tags}`), D-8 (deleting a note revokes its link), D-11 (the key is the only secret), A-4 (in memory), A-5 (boundary), A-3 (the freeze; nothing else changes).
4. **Whether each point of section 4 is settled, recorded as a question, or silently skipped.** I will say which. A point recorded as a question for the user is correct; a point settled by the draft that the user did not delegate is a finding.
5. **Honest wording**: "not applicable" has its reason; a claim of "erased", "private", "secure", "no personal data" is true as stated; what was reasoned is not written as run.

Not run at all: the product itself (`node_modules/` is absent; no install, no test run). My two experiments used plain Node only.
