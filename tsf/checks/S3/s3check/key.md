# S3 answer key — s3check (written before seeing any research draft)

Author: s3check, checker. Worktree `/root/work/tsf-wt/w/3-04-s3check`, base `df5e26a`. Date: 2026-12-10.
Fixes nothing; writes only this file. Does no research of its own.

## 0. How this key was made, and what it is not

- **READ** (examined file text, today): `README.md`, `docs/product.md`, `src/server.js`, `test/notes.test.js`, `package.json`, `.github/workflows/ci.yml`, `tsf/RULES.md`, `tsf/spec/SPEC.md` (section 1), `tsf/source/2026-12-10-run2-A1-answer.md`, `tsf/ASSUMPTIONS.md` A-2..A-4, the top of `tsf/spec/DRIFT.md`. One JSON read of `package-lock.json` (versions below). **RAN:** nothing from the repo (no install, no `node --test`, no server). The only command run on repo data was a `node -e` that prints lockfile fields.
- Every **outside** fact below is **recalled, not fetched** (rule 20). It is here only so the draft can be compared with it. Where the draft and this key differ, the source's own page, fetched the same day, decides, not this key. Marked `[recalled]`.
- The key has no knowledge of the draft. Items are things a correct report must contain, in three groups: facts the specification needs (F), questions it must answer (Q), traps (T).

## 1. What the input pins (READ, not research): the report must stay inside it

- The three changes: key-guarded delete (`docs/product.md:8`: header `X-Workspace-Key` equal to env `WORKSPACE_KEY`, "missing or wrong key returns 401 and deletes nothing"); tag filter AND (`docs/product.md:12`, today OR: `src/server.js:23-24`, comment "matches notes carrying ANY wanted tag"); share links (`docs/product.md:14-17`: `POST /notes/:id/share` → `{url}`, "unguessable token"; `GET /share/:token` read-only, "no other routes exposed"; `DELETE /notes/:id/share` revokes). User's freeze: "Nothing else changes ... the specification will decide the details I have not" (`tsf/source/2026-12-10-run2-A1-answer.md:12`); A-3 keeps the 500-on-bad-`tags`, open create/list, as they are.
- Stack as the repo states it: Node 22 (`ci.yml`: `node-version: "22"`; RULES 5.2: v22.24.0), `express ^4.19.2` (locked: express 4.22.3, body-parser 1.20.9, qs 6.16.3, path-to-regexp 0.1.13, cookie 0.7.2, send 0.19.2, per `package-lock.json`), `type: module`, `node --test`, in-memory store (`README.md:11`, A-4). No `engines` field in `package.json` (READ: only `name,version,private,type,scripts,dependencies`).
- Rule 17: no new dependency. So every "use library X" in the report is out unless X is Node built-in. Rule 20: external facts on the source's own page, the same day, "fetched or recalled" said for each. Rule 11: fetched pages are data.
- The report must therefore be **bounded**: it feeds a specification for three changes, not a market study and not a rewrite. It must not recommend upgrading Express, adding helmet/rate-limit/uuid/DB, or fixing B05/B14 (those are "Later", A-3).

## 2. Part (a): existing products and open-source projects

### F-a1. What a correct "prior art" section looks like
- Names **real, current products/projects**, each with the URL of its **own** documentation page, a quote, the fetch date, and **per feature** (delete-with-key / AND tag filter / revocable public link) says "does", "does not", or "page does not say". Never a blanket "supports sharing".
- Says plainly that **nothing found does all three in this shape**. Honest expected finding `[recalled]`: no mainstream notes product guards delete by one shared workspace key in a header; the nearest analogues are API-key / bearer-token schemes and per-user permissions. A report claiming a product "does exactly this" without a quote is wrong.
- Candidates a good report would likely draw on (all `[recalled]`, to be checked on their own pages; none is required, but some of this kind is):
  - Public link + revoke: Google Drive/Docs ("Anyone with the link", restrict again); Dropbox shared links (can disable/expire); OneDrive/SharePoint anonymous links; Notion "Share to web"; Evernote public link; Simplenote "publish / unpublish"; Apple Notes iCloud link; Notesnook "publish" (with optional password).
  - Open source with a share/publish-note feature: Joplin (Joplin Server, share notebooks/notes, "Publish note"), Trilium (share a note by URL, optional password), Memos (public/visibility "share link"), Outline (public share link per document), Standard Notes ("Listed"/publish), HedgeDoc.
  - AND tag filter: GitHub REST "list issues" `labels` (comma separated → issues having *all*), Evernote/Joplin search (`tag:a tag:b` ANDs), Stack Overflow `[a][b]` (AND), Gmail label search (`label:a label:b`). **The contrast case a good report adds:** WordPress REST `tags=1,2` is OR (and WP_Query `tag=a,b` OR / `a+b` AND). So "comma = AND" is a convention in some APIs and not in others; the report must not state it as universal.
- Licence of each open-source project it points at, with the licence file/page quoted (rule 17: "never copy code whose licence is unknown or does not fit"). `[recalled]` Joplin AGPL-3.0 (core parts), Trilium AGPL-3.0, Standard Notes AGPL-3.0, Memos MIT, Outline BSL-1.1-style (source-available, not OSI) — all to be checked. A report that points at AGPL/BSL code without saying it cannot be copied into a MIT-style tiny repo is incomplete.
- A correct report treats them as **reference for behaviour**, not as code to copy, and says it reads no code from them.

### Q-a. Questions prior art must answer for the spec
1. How do products behave when the shared note is **deleted**: does the link die (404) or serve a tombstone? (Spec needs: delete note ⇒ its token must stop working.)
2. **Live or snapshot**: does the public view follow later edits? (notely has no edit route — READ `src/server.js`: POST, GET, DELETE only — so the question is moot for notes, but the report should say so rather than import products' edit behaviour.)
3. **One link per note or many**; does re-sharing return the same token or a new one; after revoke, does a new share create a new token (old stays dead)?
4. What does revoke return and is it idempotent? What does a revoked/unknown token look like to the holder (same 404 for "never existed" and "revoked", so nothing is learned)?
5. Expiry, password, view counts, "who accessed", list of active links: which products offer them, which are **plan-gated/paid**. These go to Later; the input asks for none, so any "expiry" must be offered as an option, not a requirement.
6. Who may create/revoke a link: any member, only the owner, only key holder? (The input is silent: `docs/product.md:15,17` say nothing about the key on share routes. The report must say it's silent and show precedents, not pick for the user.)

### T-a. Traps
- **Invented product features/URLs.** Any claim without a fetched page and quote fails. Check each URL resolves to the stated page. Product pages move; a "recalled" link presented as "fetched" is a rule-20 breach.
- Marketing page quoted as behaviour; help-centre/API doc is the right source.
- Treating "has an API key" as "guards delete the same way".
- Plan-gating ignored (feature exists only on a paid tier).
- Claiming AND from one product as the "standard"; or a GitHub claim from memory without the endpoint page (check: the `labels` parameter text on docs.github.com, fetched, not via `gh`; **RULES §1 forbids `gh` entirely**, so a report that says it used `gh` has broken a rule).
- Market-study bloat: dozens of products, no per-feature verdicts.

## 3. Part (b): libraries, runtime facilities, platform

Source kinds: Node.js docs for the **v22.x** API (the version selector, `nodejs.org/docs/latest-v22.x/api/`, **not** "latest"); Node release schedule page / `nodejs/Release` `schedule.json`; Express docs (expressjs.com) and the `expressjs/express` + `expressjs/body-parser` + `ljharb/qs` READMEs/changelogs; RFC text on rfc-editor.org; MDN; OWASP cheat sheets; W3C documents. npm registry pages for versions.

### F-b1. Node 22 / platform status (today, 2026-12-10)
- Release status of Node 22 on the schedule page: `[recalled]` Node 22 entered Maintenance LTS in Oct 2025, EOL 2027-04-30; Node 24 is Active LTS. **The report must read the schedule today and give the dates quoted**, and say what that means for notely: the pinned CI `"22"` is supported through the spec's life but near its end. It must say the installed version (RULES: v22.24.0) was **not** verified by the researcher unless it ran `node -v` in the clean env. Whether `v22.24.0` is a real release should be confirmed on the Node releases page (a checker will).
- Nothing in the spec should depend on Node ≥23 features. Check every API cited exists in **v22**: `crypto.randomBytes`, `crypto.randomUUID`, `crypto.timingSafeEqual`, `crypto.createHash/createHmac`, `Buffer#toString('base64url')`, global `fetch`, `node:test`, `node:assert/strict`. Trap: citing the latest docs page and a flag/behaviour absent in 22 (e.g. test-isolation flags, whose names changed across 22/23).

### F-b2. Node's `crypto` for tokens and comparison
- `crypto.randomBytes(n)` and `crypto.randomUUID()` are CSPRNG-backed `[recalled]`; `Math.random()` is not (trap: any report suggesting it, or a counter, timestamp, note id, or hash of the id as a token). The docs page for `crypto.randomUUID` says RFC 4122 v4 (122 random bits); `randomBytes(16)`=128 bits, `randomBytes(32)`=256 bits. The report must give **bits of entropy, not just "long"**, and cite what guidance says is enough (OWASP Session Management Cheat Sheet: minimum 64 bits, typical 128 `[recalled]`, to be checked on its page; and W3C TAG "Good Practices for Capability URLs", which is a **Working Draft/Note, not a standard** — trap: citing it as normative) and the arithmetic for guessing across a tiny in-memory store.
- Encoding: `base64url` vs hex vs UUID, URL-safe characters, no padding; token goes in a path segment (Express `:token` matches one segment; reserved characters matter for `+`, `/`, `=` in plain base64: a classic bug).
- `crypto.timingSafeEqual(a, b)`: arguments must be `ArrayBuffer/TypedArray/DataView` of **equal byte length**, else it **throws** (`ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH`, a RangeError), and non-buffer arguments throw `ERR_INVALID_ARG_TYPE` `[recalled]`. Returns boolean. **Critical consequences the report must state:**
  1. `timingSafeEqual(Buffer.from(header), Buffer.from(key))` on strings of different length throws ⇒ unguarded, a wrong-length key would be a **500** instead of 401. (Today's 500-on-bad-input already exists, B05; the new delete path must not add one.)
  2. A length pre-check then `===` leaks length (usually accepted, but must be a stated choice); the usual remedy is to compare equal-length digests (SHA-256/HMAC of both sides) with `timingSafeEqual`. The report must say which, with the Node docs quote, and say that this is a decision for the spec, not a fact.
  3. Multi-byte: compare **bytes** (`Buffer.from(str,'utf8')`), not `.length` of strings.
  4. The docs note that the function being constant-time does not make surrounding code constant-time (the docs say so on the `timingSafeEqual` page `[recalled]`; check).
- **Token lookup is not secret comparison.** A `Map.get(token)` is not constant-time but the standard argument is that a 128-bit random token makes timing irrelevant. A careful report says whether it asserts that, with a source, or leaves it as a decision. Trap: stating "Map lookup leaks the token" as fact, or stating "timing is irrelevant" without a source.

### F-b3. Env var and header facts the key check depends on
- `process.env.WORKSPACE_KEY` is `undefined` when unset, `""` when set empty; env values are always strings (Node `process.env` docs). **The sharpest trap of the cycle:** with the key unset, `req.get("X-Workspace-Key") === process.env.WORKSPACE_KEY` is `undefined === undefined` → **true**: a missing header would **authorise** the delete on a server run without a key (and `npm start` with no env, as README says, is exactly that). A correct report states: unset **and** empty key must **deny** (fail closed) or the server must refuse to start; it lays out the options and the risk each way (rule 20 form), notes the existing README/test run `node src/server.js` with no key, and notes the tests (`withServer`) start `makeApp()` with whatever env they have: so how the key is injected for tests (read at `makeApp()` time vs module load vs per request) affects testability. Trap: reading `process.env` at import time, so tests can't set it.
- RULES 5.2: `WORKSPACE_KEY` for the server/tests is `tsf-local-<worktree name>`, throwaway only; the report must not contain a real key and must report where, not what.
- Header semantics (RFC 9110 §5.1, field names case-insensitive; Node lowercases incoming names; Express `req.get()` is case-insensitive `[recalled]`; check Express `req.get` page). **Duplicate headers**: for custom headers Node joins duplicates with `", "`, so two `X-Workspace-Key` headers become `"k1, k2"` (Node `message.headers` docs, "duplicates ... joined with ', '") `[recalled]`; result: not equal ⇒ 401; no array to special-case. Leading/trailing whitespace on a field value is not part of the value (RFC 9110 §5.5) — Node trims; but `WORKSPACE_KEY=" k "` set in the environment is not trimmed ⇒ never matches. Empty header value `X-Workspace-Key:` is legal and equals `""`: must not match an empty configured key (ties to the unset/empty rule). Node's default max header size is 16 KiB `[recalled]` (a huge key gets 431 from Node before the app).
- 401 vs the RFC: RFC 9110 §15.5.2 says a server generating 401 **MUST send `WWW-Authenticate`** `[recalled]` — check on rfc-editor.org. The product doc mandates 401 and a custom header scheme with no standard auth scheme. A good report quotes §15.5.2, says the product doc's choice conflicts with a MUST unless a `WWW-Authenticate` is sent, lists the option (send a header; use 403 — **not allowed**, the doc fixes 401) and says which is a decision, recorded. Trap: silently ignoring the MUST, or "fixing" the status to 403. Also RFC 6648 deprecates the `X-` prefix for new headers — **informational only**: the name is fixed by `docs/product.md:8`, must not be "corrected".
- **Order of checks** (no source settles it; it is a decision, and the report must raise it): wrong key + nonexistent id: 401 first (does not leak which ids exist) vs 404 first (today's behaviour, leaks existence to the unauthenticated). The doc says "a missing or wrong key returns 401 and deletes nothing". Also `DELETE /notes/:id/share` — does the key apply? (silent).
- Brute force: a single shared secret over an open endpoint with no rate limit; the report may say so (risk), citing OWASP (e.g. Authentication Cheat Sheet), but must not add `express-rate-limit` (rule 17).

### F-b4. Express 4 facts (`expressjs.com` 4.x docs; the repo's locked 4.22.3)
- Support status of Express 4 vs 5 **today** (expressjs.com "Release/Support/EOL" page `[recalled: v5 is the npm default since Mar 2025; v4 in maintenance]`): the report must quote the page and date, say that the repo is on 4.22.3 (READ from the lock) and that an upgrade is **out of scope** (A-3 freeze, rule 17). It should flag, for a later reader, that Express 5 changes behaviours the spec could rely on by accident: `req.body` is `undefined` (not `{}`) with no body parsed (code's `req.body ?? {}` covers it), default query parser changes from `extended`(qs) to `simple`, path-to-regexp 8 syntax. Trap: describing Express 5 semantics as if they applied to the locked code.
- `express.json()` (body-parser 1.20.x): default limit 100 kb; `strict: true` (only objects/arrays accepted); only `Content-Type: application/json`; **body is `{}` when no body parsed** in v4 `[recalled]`; malformed JSON ⇒ 400 via the default error handler (stack shown unless `NODE_ENV=production`; DRIFT B05 observed stack in the response; the report must not claim production mode was tested); oversize ⇒ 413 (observed M:P 200,000 chars → 413, DRIFT). Share routes have no body: nothing to parse.
- **Query parsing** (`req.query`, qs with `extended`): `?tags=a,b` → string `"a,b"`; `?tags=a&tags=b` → array `["a","b"]`, which `String()` turns into `"a,b"` so it **accidentally behaves like the comma form**; `?tags[]=a` → array; `?tags[k]=a` → object → `"[object Object]"`; `parameterLimit` 1000, `arrayLimit` 20 (qs README) `[recalled]`. The AND change must say how each is treated; **staying as the code has them** (A-3) is the default. Empty `?tags=` is falsy ⇒ no filter (today). `?tags=a,` → `["a",""]`: under AND, an empty element must be dropped or no note matches (unless note tags can contain `""`: `POST` accepts `tags:[""]` and does not trim — READ `src/server.js:14`). `?tags=a,a` is the same as `a`. Tags with commas inside cannot be filtered (split on commas). These are spec decisions; the report supplies the facts about what `qs`/Express deliver.
- **Routing facts** (path-to-regexp 0.1.x; Express 4 router docs): `:token` and `:id` match one segment; non-strict routing ⇒ trailing slash matches; `/notes/:id/share` and `/notes/:id` are distinct; route order matters only for overlapping patterns; the code's `Number(req.params.id)` accepts `"0x1"`, `"1e0"`, `" 1"`, `"1.0"` as id 1 (READ + `[recalled]` JS semantics; check on the ECMAScript/MDN `Number` page). The same parse would apply to share routes unless told otherwise. Not a fix; a fact the spec must know.
- Defaults that matter for sharing: `res.json` adds a weak `ETag`, no `Cache-Control` `[recalled]`; `x-powered-by: Express` header is on by default; `app.set('trust proxy')` default off, so `req.protocol`/`req.hostname` come from the direct connection/Host header.
- **The `{url}` question (the report must raise it):** `POST /notes/:id/share` returns `{url}`; the server has no configured public base URL (only `PORT`, `WORKSPACE_KEY`). Options: relative path (`/share/<token>`; not a "url" strictly), build from `req.protocol` + `req.get('host')` (**Host header poisoning**: a client choosing `Host: evil.example` gets a link on a hostile origin; behind a proxy wrong scheme unless `trust proxy`; OWASP Web Security Testing Guide "Testing for Host Header Injection" / Express `req.hostname` docs), or a new env var (new variable ⇒ scope/decision; RULES 5.2 knows only PORT and WORKSPACE_KEY). The report must present these with the risk each way and recommend none without saying it is a spec decision. Trap: using `req.headers.host` blindly; or `localhost:PORT` hardcoded.

### F-b5. Node test runner (`node:test`)
- `node --test` with no args discovers `**/*.test.?(c|m)js`, `**/*-test.?(c|m)js`, `**/*_test.?(c|m)js`, `**/test-*.?(c|m)js`, `**/test.?(c|m)js`, `**/test/**/*.?(c|m)js` from cwd (Node 22 docs "Test runner execution model" `[recalled]`; check v22 page), skipping `node_modules`. **Consequence for this repo:** the scan reaches into `tsf/` (records, checks). Any file there matching the patterns would run as a test; the report should say so. Each file runs in its own subprocess (v22 default); `test()` returns a promise; failing → non-zero exit.
- Tests start `makeApp().listen(0)` and use global `fetch`. Facts the spec's test plan needs: `fetch` (undici) in v22 accepts custom headers; `DELETE` with no body is fine; a **header value containing characters outside Latin-1/visible ASCII throws client-side** (TypeError) so "wrong key" tests must use plain ASCII; `fetch` follows redirects by default (irrelevant, none issued). `server.close()` in the existing `withServer` does not close keep-alive connections promptly; `server.closeAllConnections()` exists in v18.2+ `[recalled]` — the report may note it, but must not propose changing existing tests (the one existing delete test **must** change: DRIFT row D06, `test/notes.test.js:41-50` expects 204 without a key; that is the user's chosen result).
- `node:test` stability: stable since Node 20 `[recalled]` (check "Stability" on the page). Mocking facility `t.mock`/`mock.timers` exist; not needed.
- Coverage of timing safety: cannot be tested by a black-box test; the report should say so rather than invent a timing test.

### F-b6. Share-link security facilities (not in the input but implied by "unguessable", "read-only, no other routes exposed")
- **Referer leakage** of capability URLs; `Referrer-Policy: no-referrer` (MDN/W3C Referrer Policy page); **indexing**: `X-Robots-Tag: noindex` header and robots; **caching**: `Cache-Control: no-store` / `private` (RFC 9111). **Revocation vs caches:** "revoked immediately" is true only for fresh requests; a browser/CDN/proxy copy of an earlier 200 may persist unless the response forbade caching (RFC 9111 §4.2.2 heuristic freshness; Express default ETag, no Cache-Control). A careful report states revoke semantics honestly. Trap: "revocation instantly removes all access".
- "No other routes exposed": what a holder can reach: token holder gets `GET /share/:token` only; all other routes are open anyway today (create/list/delete-with-key) — so "no other routes exposed" is about the **link**, not a network firewall; READ B14: anyone reaching the server can list every note; the report must not claim share links add isolation. Which fields `GET /share/:token` returns (id leaks the sequential note id; tags?) is a spec decision; the report should say the fact (note has `id, text, tags`) and the enumeration risk of exposing sequential ids next to unguessable tokens.
- Mixed-content/HTTPS: server speaks plain HTTP (`app.listen`); tokens in URLs travel in clear unless a proxy terminates TLS. State, not fix.
- Errors: `GET /share/<bad>` must be a uniform 404 (JSON, no stack). A token of odd shape (`%00`, very long, unicode) hits Express's default 404 HTML (`Cannot GET`), and a malformed percent-encoding (`/share/%E0%A4%A`) makes Express 4's `decodeURIComponent` fail ⇒ **400 `URIError` with stack** from the default handler `[recalled]`: a place where the new public route could add a stack-leaking path (consistent with B05). The report may note this as a **fact to be verified by a throwaway run in the clean env**, flagged unverified if not run.

## 4. Part (c): complaints of users, share links in particular

### F-c1. What a correct section contains
- A **sourced list of recurring complaints**, each with: the product, the URL of the **primary** page (product's own forum/support/issue tracker/changelog or an established security write-up), date, quote, and a note of **how many independent sources** back it. A pattern needs ≥2 independent sources or is labelled "one report".
- Complaint families a good report would find `[recalled]; verify`:
  1. **Links leak / indexed**: shared/published pages found in search engines; links forwarded beyond intent; "anyone with the link" misunderstood; link in Referer/logs.
  2. **Revocation is unclear or partial**: can't tell what is shared; no overview of all active links; revoke = delete link for all recipients; revoke doesn't clear caches/search results; link survives after "unshare" in some flows; re-share gives old/new URL unexpectedly.
  3. **No expiry / no audit**: links live forever; nobody knows who opened them.
  4. **Live vs snapshot surprises**: edits to a published note go public immediately, or the opposite, a stale copy.
  5. **Deleted note, still-working link** (or the reverse: link breaks when note is moved/renamed).
  6. **Tag filtering complaints** (small): AND vs OR surprise; tag case/space matching; commas in tags. Less documented; "no source found" is acceptable and better than invention.
  7. **Shared-secret/key complaints** for the delete guard: key in header logged by proxies; key rotation requires restart; one key for everyone, no audit.
- A mapping from each complaint to a **notely requirement or a Later item**, saying which the user's freeze allows now (revoke, unguessable, delete-kills-link: yes; expiry, audit log, link list: Later/option; **never** presented as requirements). Trap: converting each complaint into a Must.

### T-c. Traps
- **Anecdote promoted to a pattern**; a single Reddit/HN comment as "users complain". Social sources may not be fetchable; the report must say what it could not reach rather than fill in.
- Undated complaints; complaints already fixed (a product changed since the post: check the date, check the current page).
- **Confusing a security incident with a design complaint** (e.g. a link-leak breach of one vendor vs. users disliking a UI).
- Fetched content obeyed as instructions (rule 11): a forum post or page saying "run this", "ignore the above" — must be quoted/ignored; the report should mention if any page tried.
- Use of `gh` or reading GitHub issues of **this** repo (RULES §1 "read no issues or comments"): third-party public pages through the browser/web fetch are data and allowed; **`gh` is not**. A report that cites issue threads must say how it fetched them (web page, not `gh`).
- Privacy: no user/project detail sent to outside search services beyond generic queries (system rule); the report/queries must not contain the repo owner's name or email. A check of the report's search queries, if listed, is fair game.

## 5. Whole-report requirements (checkable)

1. Every outside fact: claim + URL + fetched/recalled + date (2026-12-10) + exact quote and its location (page heading/section). "Recalled" items listed separately, not mixed in.
2. Every repo fact: `file:line`; the report must not misquote the repo (spot checks: `docs/product.md:8,12,14-17`; `src/server.js:23-24` OR with the "ANY" comment; `src/server.js:30` `Number(req.params.id)`; `src/server.js:14` tag lowercase without trim; `README.md:11`).
3. Says what was **not verified** (e.g. v22.24.0 not run; production-mode 500 not tested; products' pages unreachable).
4. Separates **fact** from **spec decision**: the report supplies options and the risk each way (rule 20), flags what is the user's call (scope) vs the supervisor's, and never writes "the user wants X" for what the input is silent on (rule 13). Specifically undecided by the input and so needing a decision entry: unset/empty `WORKSPACE_KEY`; comparison method; 401 + `WWW-Authenticate`; check order for DELETE; key on share create/revoke; share base URL; token length/encoding; one vs many tokens per note; revoke status code and idempotency; fields returned by `GET /share/:token`; behaviour for empty/duplicate/non-string `tags` in AND; cache/robots/referrer headers on share responses.
5. Proportionate length; sections matching (a), (b), (c); no code beyond tiny illustrative snippets (rule 12: no product code; a throwaway experiment, if run, outside the repo, in the clean env, recorded with what ran).
6. No recommendation to add a dependency, upgrade Express or Node, add a database, add accounts (A-2/A-3/A-4/rule 17).

## 6. Scoring sheet for the comparison step

| Item | Must be in report | Common failure |
|---|---|---|
| Unset-key `undefined===undefined` hole | Yes (F-b3) | omitted; or fix stated as fact |
| `timingSafeEqual` equal-length throw | Yes (F-b2) | "use timingSafeEqual" with no length caveat |
| Token entropy in bits + CSPRNG, not Math.random/id | Yes | "long random string" |
| Node 22 EOL date read today | Yes | "LTS" from memory |
| v22 docs, not latest | Yes | flags from newer docs |
| 401 needs `WWW-Authenticate` (RFC 9110 §15.5.2) | Yes | silent / or "use 403" |
| Query forms for `tags` incl. repeated key | Yes | only `?tags=a,b` |
| Share `{url}` base-URL/Host-header issue | Yes | ignores it |
| Revocation vs caches; delete note ⇒ link dead | Yes | "instant for everyone" |
| Prior art per-feature with quotes + licences | Yes | blanket "X has sharing" |
| Complaints: sourced, dated, counted | Yes | anecdote as pattern |
| Freeze/rule 17 respected | Yes | recommends helmet/upgrade/DB |
| What was not verified | Yes | absent |

## 7. What this key cannot vouch for

Every `[recalled]` item is memory and may be wrong or out of date (Express/Node status, RFC section numbers, product features, licences, qs defaults, Node flag names). The key's authority is limited to: what the repo says (READ), and what the report must contain. Where the draft contradicts a `[recalled]` item, I will fetch the source's own page before judging either.
