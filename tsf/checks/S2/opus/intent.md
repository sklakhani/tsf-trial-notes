# S2 intent — Opus (drafter, written separately)

Run 3, worktree `/root/work/tsf-wt/w/3-01-opus`, branch `tsf/w/3-01-opus`, base `a4a188886049c1579aac436c3934cf2a0998694f`.

**Input read (and nothing else under `tsf/`):** `README.md`, `docs/product.md`, `src/server.js`, `test/notes.test.js`, the message of commit `6483897` (`git log -1 --format=%B 6483897`, ran), `tsf/source/2026-12-10-run2-A1-answer.md`, `tsf/spec/DRIFT.md`.

**Convention.** A quotation followed by a locator is what the input says. Anything marked **[inference]** is mine. The user's answer to A-1 is cited as `A1:12`, which is line 12 of `tsf/source/2026-12-10-run2-A1-answer.md` (the answer itself is all on that line). The commit message is cited as `commit 6483897`.

---

## 1. What is being asked for

The user chose two changes for this cycle and said everything else stays the same:

> "A-1: the recommended choice, options 1 and 3 together" (A1:12)

**(a) Make the code do what `docs/product.md` already says, on two points.**

> "Make the code match docs/product.md: deleting a note needs the X-Workspace-Key header and returns 401 without it or with a wrong one; the tag filter matches notes that carry every listed tag." (A1:12)

- **Deleting a note.** The document says: "Deleting requires the header `X-Workspace-Key` matching the server's `WORKSPACE_KEY` env var; a missing or wrong key returns 401 and deletes nothing." (`docs/product.md:8`). The code reads no key: the handler is at `src/server.js:29–34`, and the server reads only `process.env.PORT` (`src/server.js:40`). The existing test sends no key and expects `204` (`test/notes.test.js:48–49`).
- **The tag filter.** The document says it "returns only notes carrying **every** listed tag (AND match)" (`docs/product.md:12`). The code says "`// NOTE: matches notes carrying ANY wanted tag`" (`src/server.js:23`) and filters with `n.tags.some(...)` (`src/server.js:24`).

**(b) Build F3, the public share links.**

> "And build F3, the public share links." (A1:12)

F3 as written in `docs/product.md:14–17`:
- "## F3. Public share links (planned, not built)"
- "`POST /notes/:id/share` returns `{url}` with an unguessable token."
- "`GET /share/:token` returns the note read-only, no other routes exposed."
- "Revocation: `DELETE /notes/:id/share` invalidates the token."

None of the three routes exists. The only routes defined are `app.post("/notes"`, `app.get("/notes"` and `app.delete("/notes/:id"` (`src/server.js:9, 19, 29`).

**(c) Nothing else.**

> "Nothing else changes: the other behaviours stay as the code has them for now, and the specification will decide the details I have not." (A1:12)

**[inference]** That one sentence makes two separate grants:
1. A **freeze**. Every behaviour outside (a) and (b) stays as `src/server.js` has it today. That includes the things `DRIFT.md` lists as built but not documented (B01–B18).
2. A **delegation**. Where the user has not said something about (a) or (b), the specification decides it and does not ask again.

**Direction.** `README.md:3` says "**`docs/` is the source of truth for product behaviour.**" The commit subject says the same: "notes SaaS with docs/ as source of truth" (commit 6483897). So the gaps close toward the documents. The documents do not change, and the code moves.

## 2. For whom

- **The user who asked.** The answer was written by "the user (the operator of this trial)" (`A1:4`, the file's own header, line 4).
- **The people the product serves:**
  - "Notely stores short notes for one workspace." (`docs/product.md:3`)
  - "A tiny notes SaaS." (`README.md:3`)
  - **[inference]** Two kinds of caller follow from this:
    - Whoever holds the workspace key. Only they may delete (`docs/product.md:8`).
    - Anyone who is handed a share link. The feature is called "Public share links" (`docs/product.md:14`), and such a person gets the note "read-only" (`docs/product.md:16`).
  - **[inference]** No other kind of user is described. There are no accounts or sign-in, and `DRIFT.md:195` records that "no statement or code about payment, accounts or sign-in exists in the slice". Creating and listing notes are open to any caller today (`DRIFT.md` B14), and under the freeze they stay open.

## 3. What would make the user say it worked

Each item is **[inference]**, built from the quoted sentences beside it. The user has not stated acceptance criteria.

1. **Delete with no key, or with a wrong key.** The response is `401`, and the note is still listed afterwards. Sources: "returns 401 without it or with a wrong one" (A1:12) and "returns 401 and deletes nothing" (`docs/product.md:8`).
2. **Delete with the right key.** The note is removed. Source: "`DELETE /notes/:id` removes a note" (`docs/product.md:8`). The right key is the header "matching the server's `WORKSPACE_KEY` env var" (same line).
3. **`GET /notes?tags=a,b`.** Returns only notes that carry both `a` and `b`. Sources: A1:12 and `docs/product.md:12`.
4. **`POST /notes/:id/share`.** Returns `{url}` containing a token that cannot be guessed (`docs/product.md:15`).
5. **`GET /share/:token`.** Returns that one note, read-only (`docs/product.md:16`).
6. **`DELETE /notes/:id/share`.** After it, the old token no longer returns the note (`docs/product.md:17`).
7. **Nothing else changes.** Everything else behaves exactly as before (A1:12, "Nothing else changes").
8. **The tests prove it** (**[inference]**: the user did not say "with tests").
   - Today the suite cannot tell AND from OR. `DRIFT.md:97` says: "checks only `?tags=work` with single tags, so both AND and OR pass: it cannot detect D08".
   - It asserts the behaviour the user wants removed: "sends no key and asserts 204" (`DRIFT.md:97`).
   - **[inference]** A passing suite counts as "it worked" only if it would fail on the old behaviour.

## 4. The smallest product that would satisfy it

All of this section is **[inference]**. It is a scope sketch, not a design, and contains no product code.

- **Delete.** One check at the top of the `DELETE /notes/:id` handler. Compare the `X-Workspace-Key` header with `process.env.WORKSPACE_KEY`. On no match, return `401` and remove nothing.
- **Tag filter.** Change `.some` to `.every` on `src/server.js:24`, iterating over the wanted tags. Fix the comment on `:23`, which would otherwise be wrong.
- **Share links.**
  - An in-memory map from token to note id. This is in line with "No database: in-memory store, resets on restart" (`README.md:11`), and the freeze keeps it.
  - Three routes: create, read, revoke.
  - Each token comes from a secure random source. Whether that needs a dependency the plan does not yet name is for the tech plan (RULES rule 17). I did not check what the runtime provides.
- **Tests.**
  - Change `test/notes.test.js:41–50` to send a key.
  - Add tests for missing key, wrong key, AND with two tags, and the three share routes.
  - Changing an existing assertion must be named by a ticket (`DRIFT.md:58`: "that is a change to an existing assertion that a ticket must name (RULES §2 rule 14)").
- **Not in it:** sign-in or accounts, protection for reads or creates, persistence, link expiry beyond revocation, a UI, any change to `README.md` or `docs/`, and any fix to B01–B18. The freeze (A1:12) excludes all of these unless the specification judges one necessary to make (a) or (b) work. See section 5, item 3.

## 5. The three biggest things the input leaves open

### 1. Who may create and revoke a share link, and what the link is

- **What the documents say.** Only "`DELETE /notes/:id`" needs the key (`docs/product.md:8`). They say nothing about who may call `POST /notes/:id/share` or `DELETE /notes/:id/share` (`docs/product.md:15, 17`).
- **[inference]** If these two routes are left open, anyone who can reach the server could:
  - publish any note, because ids are sequential from 1 (`DRIFT.md` B09);
  - revoke someone else's link.
- **The `{url}` itself.** It is a URL, but the server has no configured public origin. The only setting it reads is `PORT` (`src/server.js:40`). Nothing says whether the URL is absolute or relative.
- **Lifetime.** Also unsaid: whether a note has one link or many; whether a token expires; what happens to its tokens when the note is deleted; whether a token survives a restart (with the in-memory store, the token map is "resets on restart", `README.md:11`).
- `DRIFT.md:27` names this gap: "for share links, who may create one and how long a token lives. No option above settles these."

### 2. The edges of the key check

- **Unset key.** What the server does when `WORKSPACE_KEY` is unset or empty: refuse every delete, allow every delete, or refuse to start.
- **Comparison.** How the header is compared with the key: exact bytes, case, and whether in constant time.
- **Order with not-found.** Whether `401` comes before `404` for a missing id. **[inference]** If `404` comes first, a keyless caller can learn which ids exist (`DRIFT.md` B11: "existence disclosure depend[s] on ordering of future authorization").
- **The response body for a 401.**
- **Whether the key also guards the new share routes.** This overlaps item 1.
- **The README conflict.** `DRIFT.md:26` (M08): "`README.md:11` says 'no secrets', while `docs/product.md:8` requires a shared key." The user's documents do not change before the gate (RULES rule 15). Whether `README.md` changes after it is not said.
- `DRIFT.md:58` lists the same edges: "Server behavior when key configuration is absent, comparison method, error body, ordering relative to not-found, rotation, an empty-string WORKSPACE_KEY, a repeated or blank header, whether the key value is compared case-sensitively".

### 3. How far "Nothing else changes" reaches

The freeze (A1:12) collides with things the two changes touch:

- **Leaking error pages on a public surface.** `DRIFT.md:25` (B05): a non-array `tags` "returns a 500 page that shows absolute server paths, the error and its stack frames". Share links put the server in front of the public (`docs/product.md:14`). The freeze says to leave B05 alone. **[inference]** Whether the 500 page counts as "exposed" under "no other routes exposed" (`docs/product.md:16`) is unclear.
- **"No other routes exposed"** (`docs/product.md:16`). It can mean:
  - (i) the share response gives access to nothing but the note; or
  - (ii) the server must hide its other routes from link holders.

  The second cannot be done while `GET /notes` is open to every caller (`DRIFT.md` B14) and stays open under the freeze. **[inference]** Reading (i) is the only one compatible with the freeze. The specification must say so.
- **The test that encodes the old delete.** `test/notes.test.js:48–49` must change ("Nothing else changes" read literally forbids it). **[inference]** The user plainly expects this. Option 1 of A-1 says "The test at `test/notes.test.js:41–50`, which expects a delete without a key to succeed, changes with it (D06)" (`DRIFT.md:16`). It is still an assertion change that a ticket must name.
- **Tag-filter edges.** `?tags=`, `?tags=a,` and repeated values, and notes with no tags (`DRIFT.md` B10). The freeze keeps today's handling, but that handling was written for OR. **[inference]** Under AND, an empty piece in the wanted list matches only notes carrying `""`. So `?tags=a,` would, unlike today, return nothing for notes tagged only `a`. Neither the freeze nor the documents say whether that counts as "a change".

## 6. What the input says twice, in different ways

| Said once | Said again | Same, or different? |
|---|---|---|
| `docs/product.md:8` "Deleting requires the header `X-Workspace-Key` matching the server's `WORKSPACE_KEY` env var; a missing or wrong key returns 401 and deletes nothing." | A1:12 "deleting a note needs the X-Workspace-Key header and returns 401 without it or with a wrong one" | The answer drops "and deletes nothing" and drops where the right key comes from ("the server's `WORKSPACE_KEY` env var"). **[inference]** It defers to the document ("Make the code match docs/product.md"), so the document's fuller wording governs. Also said a third time in commit 6483897: "docs require X-Workspace-Key on DELETE; code does not check it". |
| `docs/product.md:12` "returns only notes carrying **every** listed tag (AND match)" | A1:12 "the tag filter matches notes that carry every listed tag"; commit 6483897 "docs say AND-match; code ORs" | Same meaning. Contradicted by `src/server.js:23` "matches notes carrying ANY wanted tag". |
| `README.md:3` "`docs/` is the source of truth for product behaviour." | commit 6483897 subject "notes SaaS with docs/ as source of truth"; A1:12 "Make the code match docs/product.md" | Same: the code moves, the documents stay. |
| `docs/product.md:14` "F3. Public share links (planned, not built)" | commit 6483897 "F3 share links documented but unbuilt"; A1:12 "And build F3, the public share links" | Same feature. The answer moves it from planned to wanted now. |
| A1:12 "Nothing else changes" | A1:12 "the other behaviours stay as the code has them for now" | The same freeze in two phrasings. "for now" marks it as this cycle's scope, not a permanent ruling (**[inference]**). |
| A1:12 "the specification will decide the details I have not" | `DRIFT.md:23` "these findings need a decision in the specification, because the documents leave each one open" | The user takes up the supervisor's framing: open edges go to the specification, not back to the user. |
| `DRIFT.md:16` option 1 "F3 stays planned" and `DRIFT.md:18` option 3 "Leave the two drifts as they are" | A1:12 "options 1 and 3 together" | Taken literally, each option's "leave the other alone" clause contradicts the other option. **[inference]** "Together" overrides both clauses. The rest of A1:12 says so explicitly: it fixes both drifts and builds F3. |
| `README.md:11` "No external services, no secrets." | `docs/product.md:8`, a shared key from the environment | Not a repetition but a **conflict**, recorded as M08 (`DRIFT.md:26`). Item 2 of section 5. |

## 7. What I assumed and what I did not do

**Assumed** (each **[inference]**, for the supervisor to confirm or overrule):

1. "the wording of A-1 in tsf/ASSUMPTIONS.md" (A1:12) is what `DRIFT.md:16–19` summarises. **I did not read `tsf/ASSUMPTIONS.md`**, because the brief limited me to the files above. If its wording of options 1 and 3 differs from `DRIFT.md:16–18`, sections 1 and 6 may need revision.
2. The freeze in A1:12 covers B01–B18 except where the specification decides a change is needed to deliver (a) or (b).
3. Changing `test/notes.test.js:41–50` is within what the user asked, not against "Nothing else changes".
4. "Public" in "Public share links" means reachable without the workspace key, not reachable without the share token.

**Did not do:**
- Read or write anything outside my worktree.
- Read any other file under `tsf/`, including the supervisor's S2 folder.
- Read `package.json`, `package-lock.json` or `.github/`.
- Run the app, the tests or an install.
- Fetch any outside page. No outside fact is introduced here: the only one close to it (a secure random source) is left for the tech plan, unchecked.
- Write product code.
- Run any `gh` command, push or fetch.

**Open questions:** none sent to the supervisor. The user delegated the open details to the specification (A1:12), so I list them above (section 5) rather than ask.

## 8. Checked / not checked

- **Ran:**
  - `. /root/work/tsf-wt/env.sh && git merge --ff-only a4a188886049c1579aac436c3934cf2a0998694f`: fast-forward 129b409 to a4a1888, touching only `tsf/FACTORY.md` and `tsf/LEDGER.md`.
  - `git log -1 --format=%B 6483897`.
  - `wc -l` on the input files.
  - A secret and scope scan of this file before commit (section 9).
- **Read:** the seven inputs above in full. Every quotation here was copied from them, and the line numbers come from the Read tool's numbering.
- **Reasoned, not run:**
  - every behaviour claim in sections 3–5 about how the code would behave after a change;
  - the effect of AND on empty pieces;
  - the 401/404 disclosure point.
- **Not checked:**
  - `tsf/ASSUMPTIONS.md`;
  - whether any claim in `DRIFT.md` still holds (I took its RAN rows as recorded, not re-run);
  - the runtime's crypto facilities;
  - `package.json` dependencies.

## 9. Pre-commit scan

Ran `git diff --cached` on this one file and searched it for keys, tokens, passwords and environment files. It contains no secret values. The strings `WORKSPACE_KEY` and "token" appear only as names quoted from the documents.
