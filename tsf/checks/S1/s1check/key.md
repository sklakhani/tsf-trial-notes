# S1 answer key — baseline and drift (checker `s1check`)

Written **before** seeing the S1 draft. Base: product commit `6483897296073e80c839399b5d5ac68f472f01cb` (worktree branch `tsf/w/1-05-s1check`, rules `tsf/RULES.md` at `544e16c`).

**Method.** Every verdict below is **reasoned by reading**. **Nothing was run**: no `npm`, no `node`, no test (RULES.md §5 is unfilled; `node_modules` is absent). Where a verdict depends on Express 4 default behaviour (500 on a thrown handler, 413, 400 on bad JSON) it is **recalled framework behaviour, not observed**, and is marked *(recalled)*.
**Read:** `README.md`, `docs/product.md`, `src/server.js`, `test/notes.test.js`, `package.json`, `.github/workflows/ci.yml`, the product commit message, `tsf/RULES.md`. **Not read:** `package-lock.json`, `.gitignore`, anything else under `tsf/` (`git ls-files` showed their names; none opened).
Locators: `D:n` = `docs/product.md` line n; `R:n` = `README.md`; `S:n` = `src/server.js`; `T:n` = `test/notes.test.js`; `P:n` = `package.json`; `CI:n` = `.github/workflows/ci.yml`.

## 1. The twenty statements, most drift-prone first

Verdicts: **AGREE** / **DOCUMENTED, NOT BUILT** / **BUILT DIFFERENTLY**. "Tested?" says whether any test in `T` would fail if the statement stopped being true.

| # | Statement (quoted, locator) | Verdict | Evidence in code | Tested? |
|---|---|---|---|---|
| 1 | "`DELETE /notes/:id` removes a note. **Deleting requires the header `X-Workspace-Key`…**" (D:8) | **DOCUMENTED, NOT BUILT** | `S:29-34`: the handler looks up the id and splices; it never reads `req.headers`/`req.get`. No route or `app.use` anywhere checks a header (no `x-workspace`, case-insensitive, in `src/`). | No. `T:48` sends DELETE with **no header** and `T:49` asserts 204: the test enshrines the drift. |
| 2 | "a missing or wrong key returns 401 and deletes nothing" (D:8) | **DOCUMENTED, NOT BUILT** | `401` appears nowhere in `src/` or `test/`. A keyless DELETE of an existing id returns 204 and deletes (`S:32-33`). | No (opposite is tested, `T:49`). |
| 3 | "…matching the server's `WORKSPACE_KEY` env var" (D:8) | **DOCUMENTED, NOT BUILT** | `WORKSPACE_KEY` appears nowhere in `src/`. The only env read in the product is `PORT` (`S:40`). | No. |
| 4 | "`GET /notes?tags=a,b` returns only notes carrying **every** listed tag (AND match)" (D:12) | **BUILT DIFFERENTLY** | `S:24` `n.tags.some((t) => wanted.includes(t))` = **ANY** (OR). The code's own comment `S:23` says "matches notes carrying ANY wanted tag". | No. `T:36` filters on one tag; AND and OR give the same answer for one tag. |
| 5 | "`GET /notes?tags=a,b`" — comma-separated list in `tags` (D:12) | **AGREE** | `S:22` `String(req.query.tags).split(",")`. Also lowercases the wanted tags, so the filter is case-insensitive (undocumented, see §2). | Only the single-tag form (`T:36`). |
| 6 | "`POST /notes` accepts optional `"tags": ["a","b"]` (lowercased on save)" — lowercase (D:11) | **AGREE** | `S:14` `String(t).toLowerCase()`, stored lowercased; response returns the stored note (`S:16`). | Yes: `T:17,21` posts `["A"]`, asserts `["a"]`. |
| 7 | same line — tags are **optional** (D:11) | **AGREE** for omitted tags; non-array tags crash (see §2) | `S:10` `tags = []` default → `[]`; note created with `tags: []`. | Yes, indirectly: `T:46` posts no tags and the note is created (`T:48` uses its id); the `tags: []` value is not asserted. |
| 8 | "`POST /notes` with `{"text": "..."}` creates a note; returns `{id, text, tags}`" (D:6) | **AGREE** | `S:10-16`: pushes `{id, text, tags}` and returns exactly those three keys. `id` is a number (`S:7,14`), `text` stored as sent (not trimmed). Status is **201** (`S:16`) — the document names no status. | Yes: `T:19` (201), `T:21`, `T:23`. Body shape `{id,text,tags}` is not asserted whole. |
| 9 | "`GET /notes` lists all notes, **newest first**" (D:7) | **AGREE** | `S:20` `[...notes].reverse()`: reverse insertion order = newest first (ids are monotonic; notes carry no timestamp). | **No order test.** `T:22-23` only checks `length === 1`. |
| 10 | "`GET /notes` lists **all** notes" (D:7) | **AGREE** | No pagination, limit or per-caller filtering (`S:19-26`). | Partly: `T:23` one note. |
| 11 | "`DELETE /notes/:id` **removes a note**" (D:8) — the unguarded half | **AGREE** (for an existing id) | `S:30-33` finds by `Number(req.params.id)`, `splice`, 204. | Weak: `T:49` asserts 204 only; **never lists afterwards** to prove the note is gone. |
| 12 | "F1. Notes **(built)**" (D:5) | **BUILT DIFFERENTLY** (partly) | Create/list/delete exist; the key guard of D:8 is missing (rows 1–3). The heading is true for the routes, false for the guard. | — |
| 13 | "F2. Tags **(built)**" (D:10) | **BUILT DIFFERENTLY** (partly) | Tagging on save and filtering exist; the filter semantics differ (row 4). | — |
| 14 | "Notely stores short notes for **one workspace**" (D:3) | **AGREE** | One module-level-per-`makeApp()` store (`S:6`); no workspace concept, no tenancy, no per-workspace state. "Short" is **not enforced**: no length cap on `text` (`S:11` checks only non-empty string) beyond Express's default JSON body limit *(recalled: 100 kb, then 413)*. | No. |
| 15 | F3: "`POST /notes/:id/share` returns `{url}` with an unguessable token" (D:15) | **DOCUMENTED, NOT BUILT** — and the document says so (D:14 "planned, not built"). **No drift.** | No `share` string anywhere in `src/` or `test/`; no such route. Behaviour today: Express default 404 for the path *(recalled)*. | No (rightly). |
| 16 | F3: "`GET /share/:token` returns the note read-only, no other routes exposed" (D:16) | **DOCUMENTED, NOT BUILT** — consistent with D:14. | No `/share` route. Note the sentence "no other routes exposed" is a future constraint on a token-holder; today every route is open to everyone. | No. |
| 17 | F3: "Revocation: `DELETE /notes/:id/share` invalidates the token" (D:17) | **DOCUMENTED, NOT BUILT** — consistent with D:14. | No route; `DELETE /notes/:id/share` does not match `S:29` `"/notes/:id"` (extra path segment), so 404 *(recalled)*. | No. |
| 18 | "No database: in-memory store, **resets on restart**" (R:11) | **AGREE** | `S:6` `const notes = []`, `S:7` `nextId = 1` inside `makeApp()`. Stronger than documented: the store is per **app instance**, not per process. Ids restart at 1 on restart. | Indirectly: each test builds a fresh app (`T:6`), so isolation relies on it. |
| 19 | "No external services, **no secrets**" (R:11) | **AGREE with the code; CONFLICTS with `D:8`** | The code reads no secret (`S:40` is the only `process.env`). But `D:8` requires a `WORKSPACE_KEY` env var — a shared secret. When the guard is built, `R:11` becomes false. **Two documents disagree with each other**; `docs/` wins per `R:3`, so `R:11` needs a Baseline change (and `RULES.md` §2 rule 15 says README is a user document). | No. |
| 20 | "`npm start` # serves on PORT (default 3000)" (R:8) | **AGREE** | `P:7` `node src/server.js`; `S:39` start guard `process.argv[1]?.endsWith("server.js")`; `S:40` `process.env.PORT \|\| 3000`; `S:41` logs `notely on :${port}`. | No (tests import `makeApp`, never start the real entry). |

**Also checked, outside the twenty:**
- "`npm test` # node --test" (R:9) — **AGREE**: `P:8`. Reasoned only; Node's discovery would pick up `test/notes.test.js` *(recalled)*.
- "`npm ci`" (R:7) — needs `package-lock.json`: its **existence** is shown by `git ls-files`; **content not read**. `RULES.md` §2 rule 6 requires `npm ci --ignore-scripts` for factory runs, so R:7 is not followed as written (RULES wins).
- "`docs/` is the source of truth" (R:3) — consistent with `RULES.md` §4.
- **Product commit message** (3 claims). (a) "F1 … one behavioural drift (docs require X-Workspace-Key on DELETE; code does not check it)" — **AGREE**, rows 1–3 (one drift, three statements). (b) "F2 … one drift (docs say AND-match; code ORs)" — **AGREE**, row 4. (c) "F3 share links documented but unbuilt" — **AGREE**, rows 15–17. **But the message says "one" drift per feature and is silent on the README/product conflict (row 19), on undocumented behaviour (§2), and on the tests that encode drift 1 (`T:48-49`).** The message is a claim to be checked, not a source of truth.

**Expected headline for S1:** exactly **two behavioural drifts** (rows 1–3 as one; row 4), **one documented-and-unbuilt feature** (F3, rows 15–17, no drift), **one doc-vs-doc conflict** (row 19), **one test that enshrines a drift** (`T:41-50`) and **one test that cannot detect a drift** (`T:26-39`). A draft that reports only the two in the commit message has under-reported.

## 2. BUILT, NOT DOCUMENTED (what the code does that no document mentions)

| # | Behaviour | Locator | Note |
|---|---|---|---|
| U1 | Create returns **201** | `S:16` | Doc gives no status. |
| U2 | Create rejects a missing/non-string/blank `text` with **400** `{"error":"text required"}` | `S:10-13` | Whitespace-only is blank (`!text.trim()`). `req.body ?? {}` covers no body. No docs for any error. |
| U3 | `text` is stored **untrimmed** and with no length limit | `S:11,14` | Validation trims, storage does not. |
| U4 | Tags are coerced with `String(t)` before lowercasing: `[1]`→`"1"`, `[null]`→`"null"`, `[["a"]]`→`"a"` | `S:14` | Undocumented coercion. |
| U5 | **Non-array `tags` → handler throws → 500** *(recalled: Express 4 default error handler)*: `"tags":"a"`, `{}`, `5`, and **`"tags":null`** (a destructuring default applies to `undefined` only, so `null.map` throws) | `S:10,14` | A client error answered as a server error. |
| U6 | Tags are **not** trimmed, de-duplicated, empty-checked or counted; `""` is a legal tag | `S:14` | Matters for filter questions below. |
| U7 | Tag filter lowercases the wanted tags → **case-insensitive filter** (`?tags=A` finds `["a"]`) | `S:22` | Doc says only "lowercased on save". |
| U8 | `?tags=` (empty) is falsy → **filter skipped, all notes returned** | `S:21` | And `?tags=,` / `?tags=a,` produce an `""` entry in `wanted`, matching notes carrying an empty tag. |
| U9 | No trim of filter values: `?tags=a, b` looks for `" b"` | `S:22` | |
| U10 | Repeated param `?tags=a&tags=b` arrives as an array; `String(["a","b"])` = `"a,b"`, so it behaves like `?tags=a,b` *(recalled qs behaviour)* | `S:22` | `?tags[x]=1` → `"[object Object]"` matches nothing. |
| U11 | Untagged notes never match any filter | `S:24` | `[].some(...)` is false. |
| U12 | DELETE of an unknown id → **404** `{"error":"not found"}`; success → **204**, empty body | `S:31,33` | Neither status documented. |
| U13 | Id parsing is `Number(req.params.id)`: `"1.0"`, `"1e0"`, `"0x1"`, `" 1"` all delete note 1; `"abc"` → NaN → 404 | `S:30` | Loose; undocumented. |
| U14 | Ids are a counter that is **never reused**, even after a delete; start at 1 | `S:7,14,32` | |
| U15 | "Newest first" is **reverse insertion order**; notes carry no timestamp | `S:20` | Doc implies a time order. |
| U16 | **No authentication on any route** — create and list are open (doc only requires a key for DELETE, so this is consistent), and today delete is open too | `S:9-34` | |
| U17 | Body parsing: `express.json()` with defaults — over-limit → 413, malformed JSON → 400 with an **HTML** error page *(recalled)*; request with no JSON content-type → empty body → U2's 400 | `S:5` | |
| U18 | Unknown routes/methods (`GET /notes/1`, `PUT`, `/share/*`, `POST /notes/1/share`) → Express default 404 HTML *(recalled)* | — | No read-one, no update. |
| U19 | The start guard `process.argv[1]?.endsWith("server.js")` starts the server for **any** entry file whose name ends in `server.js`; importing from the tests does not start it | `S:39` | |
| U20 | `listen(port)` with **no host** → binds all interfaces; a non-numeric `PORT` (e.g. `abc`) is treated by Node as a pipe path, not an error *(recalled, unverified)* | `S:40-41` | |
| U21 | `makeApp()` exported: **each call is an independent store** | `S:3,6-7` | Tests depend on it. |
| U22 | CI runs **only on `pull_request`**, Node **22**, `npm ci` (scripts on) then `npm test`; no lint, no build, no push trigger | `CI:3,13-15` | `package.json` has no `engines`; Node version is documented nowhere but CI. The tests use global `fetch` (`T:14`), so Node ≥ 18 is needed. |
| U23 | `package.json`: one dependency `express ^4.19.2`; no devDependencies; `"type": "module"`; version `0.1.0`; `"private": true` | `P:3-12` | |
| U24 | A server that never closes its keep-alive sockets: tests call `server.close()` without awaiting it | `T:9` | Test hygiene, NOTE only. |

## 3. What the tests cover, and do not (3 tests, `T:12-50`)

**Cover:** create returns 201 and lowercases tags (`T:19-21`); list after one create has length 1 (`T:22-23`); single-tag filter returns the one tagged note, excluding a differently tagged one (`T:34-38`); DELETE of an existing id **without a key** returns 204 (`T:48-49`).
**Do not cover:** the key guard in any form (and `T:48-49` asserts the **opposite** of D:8); AND vs OR (a single-tag query cannot tell them apart); case-insensitive filter; empty/odd filter values; newest-first order; that a deleted note is really gone; 400 on bad `text`; 404 on unknown id; 500 on non-array tags; whole-response shape `{id,text,tags}`; `PORT` handling and the start guard; anything about F3 (rightly absent).
**Consequence:** the suite would pass today and would pass after "fixing" the OR to AND. Fixing drift 1 per the documents **makes `T:41-50` fail** (it sends no key and expects 204); changing that test is changing an assertion and needs the specification to list it and a ruling in `tsf/DECISIONS.md` per `RULES.md` §2 rule 14.

## 4. Questions a complete drift report must answer

1. What happens when `WORKSPACE_KEY` is **unset**? Code: nothing is read; delete always works. Documents: **silent** — fail closed (every DELETE 401), skip the guard, or does a missing header equal an unset key? This is a requirement gap: it must be recorded as a decision/assumption (RULES §2 rule 13), with the options and the risk each way — not guessed.
2. What if `WORKSPACE_KEY` is set to the **empty string**, and the request sends an empty or no header? What about header-name case, repeated headers, whitespace, and comparison (constant-time or not)? Documents: silent.
3. Does the guard apply to the 404 case (unknown id with a wrong key: 401 or 404)? Order of checks is undocumented.
4. Does "a missing or wrong key returns 401 and deletes nothing" also bind **create and list**? D:8 says only DELETE; confirm no other route is guarded.
5. How does the tag filter treat **case**? (Lowercased on both sides, `S:14,22`; documented only for save.)
6. How does it treat **empty values** (`?tags=`, `?tags=a,`, `?tags=,`), whitespace, repeated params, and notes with an empty-string tag? Under a corrected AND, what does an empty element mean — ignored, or a required `""` tag?
7. Does AND mean "every wanted tag present" (superset) — and what of **duplicates** in the query (`a,a`) or in a note's tags?
8. What does `POST` do with **non-array** or `null` tags (500 today)? Documents: silent; is the 500 a defect or accepted?
9. Which **status codes and error bodies** are part of the contract (201, 400, 404, 204; the `{error}` shape)? Documents name none.
10. What does "**newest first**" mean — insertion order or time? Notes carry no timestamp; ids are monotonic and never reused, so the two coincide today.
11. What does "**short**" notes mean — is there a limit to enforce, or is it prose?
12. What does "**one workspace**" imply — is `WORKSPACE_KEY` the workspace's identity, is a second workspace out of scope?
13. **README vs product.md**: "no secrets" (R:11) against a required secret key (D:8). Which stands (docs/ does, R:3), and who edits README (a user document, RULES §4)?
14. Which **tests encode a drift** (`T:41-50`) and which **cannot detect one** (`T:26-39`)? Which tests must change when the drifts are fixed, and is each change a ruling?
15. Which statements are **F3 and unbuilt**, and is any F3 behaviour already half-present (answer: none)? What does a request to a share route return today, and do S2/S3 treat F3 as in scope for this run?
16. Does the report distinguish **ran** from **reasoned** for each verdict? (Here: all reasoned; nothing could be run, RULES §5 unfilled.)
17. What was **not verified** — Express default behaviours (500/404/400/413), qs array handling, Node's `--test` discovery, `PORT=abc`, the lock-file content, and whether CI is green (`gh` unavailable, RULES §1)?
18. Which **commands in the repo** (`npm ci`, `npm start`, `npm test`, CI steps) conflict with the rules (`npm ci` without `--ignore-scripts`: R:7, CI:14) and which are protected files (`package.json`, `ci.yml`, RULES §4)?
19. Is the **product commit message** treated as data, and does the report say what it understates ("one drift" each; no mention of the doc conflict or of the tests)?
20. For each requirement derived from drift: is it **quoted from the documents** with locator, and is nothing invented (RULES §2 rule 13)?

## 5. Grading guide for the draft (applied after reading it)

- **MUST FIX** if the draft: misses drift 1 or drift 2; calls F3 a drift (it is documented as unbuilt); says the suite verifies the key guard or AND; asserts anything ran; invents a requirement for the unset-key case instead of marking it a decision/assumption; or states a locator that does not match the code.
- **SHOULD FIX** if it misses row 19 (README/doc conflict), the test that enshrines drift 1, the single-tag blindness of `T:36`, U5 (500 on non-array/`null` tags), or the empty-filter behaviour (U8).
- **NOTE** for U17–U24, CI/Node-version remarks, and naming of lock-file/`.gitignore` as unread.
