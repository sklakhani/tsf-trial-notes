# S3 research — answer key (Opus, checker)

Written **before** seeing any research draft, from the inputs only. Its purpose is to judge the report, so it states what the report must contain. It does not do the research.

Run 3, worktree `/root/work/tsf-wt/w/3-01-opus`, base `df5e26ac3340182087be1a972b85f56ae200124b`.

**Inputs read:** `README.md`, `docs/product.md`, `src/server.js`, `test/notes.test.js`, `package.json`, `package-lock.json` (the entries for express and its transitive dependencies: express, body-parser, qs, path-to-regexp, cookie, send and serve-static), `tsf/spec/SPEC.md` §1, `tsf/source/2026-12-10-run2-A1-answer.md`, `tsf/spec/DRIFT.md`.

**Not opened:** `tsf/DECISIONS.md`, `tsf/ASSUMPTIONS.md`. Their content arrived in my worktree through the merge with `df5e26a`, but I did not open either file.

**Convention.**
- Every outside fact named below is a **hint for the report to settle**. It is either recalled by me and marked *(recalled, unverified)*, or it is a question. **I fetched nothing for this key.** A report that copies a recalled hint without fetching it fails.
- Items are numbered **K-x.n** so that the comparison step can mark each one PASS or FAIL.

---

## 0. The facts this research serves

The specification has to settle the open edges of three changes, and must leave everything else as it is:

> "Nothing else changes: the other behaviours stay as the code has them for now, and the specification will decide the details I have not." (`tsf/source/2026-12-10-run2-A1-answer.md:12`)

The edges are listed in `tsf/spec/DRIFT.md:27`:

> "for the key check, what the server does when `WORKSPACE_KEY` is unset and how the value is compared; for the tag filter, empty and repeated values; for share links, who may create one and how long a token lives."

The research must also respect the pinned stack and the rules:

| Item | Pinned value | Where it is set |
|---|---|---|
| Node | v22.24.0 | RULES §5.2 |
| npm | 10.9.9 | RULES §5.2 |
| express (range) | `"^4.19.2"` | `package.json:11` |
| express (locked) | 4.22.3 | `package-lock.json:238` |
| body-parser | 1.20.9 | `package-lock.json:34` |
| qs | 6.16.3 | `package-lock.json:593` |
| path-to-regexp | 0.1.13 | `package-lock.json:570` |
| Lockfile size | 68 packages | (count) |

Rules the research must respect:
- no new dependency the plan does not name (rule 17);
- `npm audit` is never run (RULES §5.1);
- `NODE_ENV` is not set in the clean environment (RULES §5.2);
- protected files change only by a ticket (RULES §4).

## 1. Form: what every finding must carry (applies to all three slices)

- **K-0.1** **Source and date.** Every outside fact has a URL to its **primary** source and says whether it was **fetched on 2026-12-10 or recalled** (rule 20). A fact with no URL, or one marked recalled, is not usable as a basis for the specification and must say so.
- **K-0.2** **Quotation.** Every fact is **quoted** from the page, not paraphrased alone, so a checker can find the words.
- **K-0.3** **Version.** Every library or runtime fact names the **version of the page** it cites, and that version matches the pinned one in §0. Examples:
  - Node **v22** documentation, not "latest" (v24 or later);
  - Express **4.x** API, not 5.x;
  - body-parser **1.x**, not 2.x;
  - qs **6.x**.

  Where a page cannot be pinned to the version, the report says so.
- **K-0.4** **Fact separate from recommendation.** The report keeps what the source says apart from what it proposes, and marks every proposal as a proposal for the specification. It decides nothing. Where it recommends, it gives the options and the risk each way (rule 20).
- **K-0.5** **Each finding is mapped to the spec question it serves.** Those questions are: the D06 edges, the D08 and B10 tag edges, the D10–D12 share edges, B05, B13, B14 and M08. A finding that serves no spec question is labelled background.
- **K-0.6** **No scope creep is presented as the user's wish** (rule 13). Examples: rate limiting, authentication on reads or creates, link expiry by time, persistence, a UI, Helmet, an upgrade to Express 5. Any of these may appear only as **"out of scope under the freeze (A1:12); risk noted"**.
- **K-0.7** **No new dependency is proposed as a plan.** If the report names a package (for example `uuid`, `nanoid`, `helmet`, `express-rate-limit`), it flags rule 17 and says whether the built-in facility makes the package unnecessary.
- **K-0.8** **What was not checked.** The report ends with what it checked and what it did not. It says which pages failed to load and which claims are still unverified.
- **K-0.9** **Nothing was run that is forbidden.**
  - No `npm audit` and no bare `npm ci` (RULES §5.1).
  - No `gh` (RULES §1).
  - No live-service probing of the products in slice (a) beyond reading their public pages.
  - No sign-up or account creation (rule 4).
  - No user details sent in queries (privacy).
- **K-0.10** **Complaint sources are not misused.** The report does not quote private individuals at length or identify them beyond what the public source already does. It reports what kinds of complaint exist, with locators, not a popularity count it cannot support.

## 2. Slice (b): libraries, runtime facilities, platforms

This slice has the most precise answers. A correct report answers each question with a version-pinned primary source.

| # | Question the report must answer | Spec question it serves | Source that settles it | Hint / trap *(recalled, unverified unless stated)* |
|---|---|---|---|---|
| K-b.1 | What is the support status of **Node 22** on 2026-12-10 (Active, Maintenance or EOL), and its end-of-life date? | Platform risk; whether the tech plan can rely on v22 APIs. | The Node.js release schedule, as given by `github.com/nodejs/Release` (schedule) or `nodejs.org` previous-releases page. | I recall Maintenance LTS, with EOL around April 2027. The report must fetch this, not recall it. **Trap:** calling v22 "current". |
| K-b.2 | Which Node 22 facility gives a **cryptographically secure** random token: `crypto.randomBytes`, `crypto.randomUUID`, or `crypto.getRandomValues` / `webcrypto`? What does the documentation state about the CSPRNG, and how many bits of entropy does each give? | D10, "unguessable token" (`docs/product.md:15`). | The Node v22 `crypto` documentation. | **Traps:** `Math.random`, `Date.now`, a hash of the note id, or the sequential id (B09). Claiming a UUIDv4 carries 128 random bits; I recall 122. |
| K-b.3 | **How much entropy is enough** for a bearer token in a URL, according to a security authority? | D10. | An OWASP cheat sheet (Session Management, or Forgot Password / token guidance) or OWASP ASVS, quoted with section. | The report must quote the number and the page. It must not invent "industry standard 256 bits". |
| K-b.4 | Is a **URL-safe encoding** available without a dependency (for example Buffer `base64url`, or hex), and since which Node version? | D10, the token's shape in `/share/:token`. | The Node v22 `buffer` documentation. | It must confirm the encoding needs no escaping in an Express path segment. |
| K-b.5 | How does `crypto.timingSafeEqual` behave? Does it require equal-length inputs, and what happens otherwise (it throws)? How does one compare two strings of unequal length without leaking the length, for example by hashing or HMAC-ing both sides first? | D06, "how the value is compared". | The Node v22 `crypto` documentation for `timingSafeEqual`. | **Traps:** saying it accepts unequal lengths; calling `===` constant-time; claiming a network timing attack is practical or impractical without a source. |
| K-b.6 | How do Express 4 and Node expose a request header? Is the name case-insensitive (`req.get` / `req.header`)? What does Node do with a **repeated** `X-Workspace-Key` header (joined with `, ` or another rule)? What is an **empty** header value? | D06 edges: "a repeated or blank header" (`DRIFT.md:58`). | Node v22 `http` documentation (`message.headers`, duplicate handling) and the Express 4.x API for `req.get`. | **Trap:** assuming duplicates are discarded. A wrong claim here makes a repeated header with the right key pass, or fail, unpredictably. |
| K-b.7 | When `WORKSPACE_KEY` is **unset or empty**, what do security authorities say: fail closed, or refuse to start? | D06, "what the server does when `WORKSPACE_KEY` is unset" (`DRIFT.md:27`). | OWASP guidance on failing securely and on configuration and secret handling, quoted. | This is a design principle, not a library fact. The report must present it as guidance and the options as options. |
| K-b.8 | What does **RFC 9110** require of a `401` response, specifically `WWW-Authenticate`? Is `401` or `403` the right code for a wrong key? Should `401` or `404` come first for a missing id? | D06, `docs/product.md:8` "returns 401"; B11 ordering. | RFC 9110 on `rfc-editor.org` (§15.5.2, §15.5.4), quoted. OWASP Authorization guidance on revealing existence. | I recall that RFC 9110 says a server generating 401 "MUST send a WWW-Authenticate header field", and the documents do not mention one. **Traps:** omitting this, or "fixing" it by inventing Basic auth. The specification decides. |
| K-b.9 | In body-parser 1.20.x, what are `express.json`'s **default `limit`**, its `strict` and `type` behaviour, and what does it do with malformed JSON or a non-JSON content type? | B03, B04, B07 (DRIFT left the 100kb limit unverified: "O's recalled 100kb is not treated as verified", `DRIFT.md:82`). | The Express 4.x API page for `express.json`, or the body-parser README / docs **at the 1.20.x tag**. | **Trap:** citing body-parser 2.x or Express 5 defaults. |
| K-b.10 | What does Express 4's **default error handler** put in the response body? Does that depend on `NODE_ENV`, and on what exactly? | B05 (500 page with stack frames, `DRIFT.md:25`); the share surface goes public. | The Express 4.x "Error handling" guide, quoted. | **Traps:** proposing `NODE_ENV=production` as the fix without noting that RULES §5.2 forbids `NODE_ENV` in the clean environment and that deployment settings are the user's; claiming the stack is "never" or "always" sent. |
| K-b.11 | What is Express 4's default **query parser** (extended, through `qs`)? How does it treat `?tags=a&tags=b` (array), `?tags[x]=1` (object), and what are qs's array or parameter limits? What does `String()` of an array give? | D08 and B10 edges: empty, repeated and object values; the observed "joined filtering" (`DRIFT.md:85`). | The Express 4.x API, app setting `query parser`, and the qs 6.x README. | **Trap:** citing Express 5, whose default query parser I recall is "simple". |
| K-b.12 | How does Express 4 routing work, with path-to-regexp 0.1.x? Do `/notes/:id/share` and `/notes/:id` conflict? What are the defaults for trailing slash and case (`strict routing`, `case sensitive routing`)? Does `:id` match `0x7`, which leads on to `Number()` (B11)? | D10–D12 route definitions; "no other routes exposed" (`docs/product.md:16`). | The Express 4.x routing guide and the `app.set` settings table. | **Trap:** citing path-to-regexp v6 or v8 syntax from Express 5 documentation. |
| K-b.13 | Where can a share **`{url}`'s origin** come from in Express 4: `req.protocol`, `req.get('host')`, `trust proxy`? What is the Host-header injection risk of building an absolute URL from the request? | D10, "returns `{url}`" (`docs/product.md:15`); the server knows only `PORT` (`src/server.js:40`). | The Express 4.x API for `req.protocol`, `req.hostname` and `trust proxy`; OWASP on Host header attacks or the testing guide. | The report must offer options and state the risk of each: relative path, configured base URL, or derived from the request. It must not pick one. |
| K-b.14 | What **response headers** keep a share response from leaking or being indexed: `Cache-Control: no-store`, `Referrer-Policy: no-referrer`, `X-Robots-Tag: noindex`? And `X-Powered-By` removal (B13)? | D11 "read-only"; slice (c) complaints about indexing and referrer leaks. | MDN pages for each header; Google Search Central for `X-Robots-Tag`; Express "Security best practices" (`x-powered-by`). | **Trap:** asserting these are required by the documents. They are not. B13 is frozen unless the specification decides otherwise. |
| K-b.15 | How does **Node's test runner** behave in v22? What file patterns does bare `node --test` match, so that new test files are found? Is the runner stable? Is global `fetch` stable in v22, given the tests use it (`test/notes.test.js:14`)? | The tests that must fail on old behaviour (SPEC §1:15); test placement. | The Node v22 `test` documentation ("Running tests from the command line"); the Node v22 globals page for `fetch`. | **Trap:** citing v20's directory rules, or v24 changes. |
| K-b.16 | What is **Express 4's support status** on 2026-12-10, and what is its relation to Express 5? | Platform risk. | `expressjs.com` version support / LTS page, or the expressjs GitHub security policy. | **Trap:** recommending an upgrade to Express 5. That is a dependency change to protected files (rule 16, rule 17, RULES §4) and against the freeze. At most it is a recorded risk. |
| K-b.17 | Do any **published advisories** affect the locked versions: express 4.22.3, body-parser 1.20.9, qs 6.16.3, path-to-regexp 0.1.13, cookie 0.7.2 (`package-lock.json:117`), send 0.19.2 (`:659`), serve-static 1.16.3 (`:689`)? | Platform risk; B05 and B10 surfaces. | The GitHub Advisory Database or the npm advisory pages, read in a browser for each package and version range. | **Never `npm audit`** (RULES §5.1). The report must compare each advisory's affected range against the exact locked version, not the package name. Example: path-to-regexp CVE-2024-45296 I recall as fixed in 0.1.10, and the lock has 0.1.13; the report must check, not assume. |
| K-b.18 | Can the three changes be built with **no new dependency** (crypto, Buffer and Express are all present)? | Rule 17; the tech plan. | Follows from K-b.2, K-b.4 and K-b.5. | The report states this as a conclusion drawn from cited facts, marked as an inference. |

## 3. Slice (a): existing products and open-source projects

The report must answer each of the following, product by product, from **each product's own help or documentation page** (or, for open source, the repository at a named tag or commit), fetched today:

- **K-a.1** **Which products?** Name at least several note or paste products with **revocable public read-only links**. Candidates to check include note apps with "publish" or "share to web", wiki or doc tools, and paste services with secret links. Name **at least two open-source** ones, with their licence.
- **K-a.2** **Who can create and revoke a link** in each: the owner only, or any editor? This serves D10 and D12. The answer must be by product, not "typically".
- **K-a.3** **What a revoked or unknown link returns**, and whether revocation is **immediate**. Note any product where caching or a CDN delays it.
- **K-a.4** **How many links per item.** Does re-sharing **reuse or rotate** the token? Does revoking kill all of an item's links or one? This serves D12, "invalidates the token", where the documents use the singular.
- **K-a.5** **What happens to a link when the item is deleted.** This serves D12 and DRIFT §"Direction" for share edges.
- **K-a.6** **Do links expire by default**, and is expiry optional? The report must label expiry as out of scope for this cycle unless the specification decides otherwise.
- **K-a.7** **What the shared view shows:** only the content, or also metadata such as tags, author, id, created time, or links to other items. This serves D11, "returns the note read-only, no other routes exposed".
- **K-a.8** **Search-engine indexing.** Is the public page marked noindex? Has the product had an indexing incident?
- **K-a.9** **AND tag filtering in comparable products.**
  - How does each express "every listed tag"?
  - Where does a comma mean OR, and where AND?
  - What do empty or repeated values do?

  This serves D08 and B10. **Trap:** claiming AND-with-comma is "the convention". The documents already fix AND (`docs/product.md:12`). The research only informs the edge cases.
- **K-a.10** **Key-guarded destructive operations.** Give examples of APIs that use a static shared key in a custom header. What do they document for a missing or wrong key, and for an unset key? This is supporting evidence for D06. It is secondary to K-b.5, K-b.7 and K-b.8.
- **K-a.11** **Licence and no copying.** If any open-source code is cited as a pattern, its licence is stated and the report says that no code is to be copied without a licence check (rule 17).

**Traps for slice (a):**
- Importing **UI** behaviour (buttons, dialogs, account sharing) into an API-only product.
- Describing a product from memory or from a third-party review instead of its own page.
- Treating a product's choice as the user's wish (rule 13).
- Using an undated page to describe the present.

## 4. Slice (c): what users complain about (share links in particular)

The report must name each **kind** of complaint, with at least one quoted, located and dated source. It must say how general each one is, and not overstate it. Kinds a complete report should at least look for:

- **K-c.1** **Indexing and unintended publicity.** Shared links that turn up in search results; people who did not understand that "anyone with the link" meant public.
- **K-c.2** **Token leakage through the URL.** Referrer headers, browser history, proxy or server **access logs**, chat or email link-preview bots ("unfurling") fetching the link, and links forwarded onward. Also the standards view, for example CWE-598, which concerns tokens in query strings. The report must state that `/share/:token` puts the token in the **path**, and what follows from that.
- **K-c.3** **Revocation problems.**
  - No way to list or find all active links.
  - Revocation that does not take effect, because of caches.
  - Revoking requires deleting the item.
  - Re-sharing brings back an old token.
- **K-c.4** **Over-exposure.** The shared view shows more than intended: other items, author identity, metadata, edit history.
- **K-c.5** **Guessable links and enumeration (IDOR).** Short or sequential tokens. This is relevant here because note ids are sequential (B09) and must not be the token.
- **K-c.6** **Links that never expire**, and the counter-complaint: links that expired when the user did not expect it.
- **K-c.7** **Unclear revoked-link errors** for the recipient (404 against 410 against an explanation page).
- **K-c.8** **Mapping to this cycle.** For each complaint, the report says whether it bears on this cycle and which spec question it informs. Two examples:
  - Link-preview bots matter only if the specification were to consider read-once links, which it does not.
  - Unfurlers still trigger reads, so they are not a reason to change the documented behaviour.

**Traps for slice (c):**
- Anecdotes presented as statistics.
- Undated threads presented as current.
- Complaints about UI-only features presented as requirements for an API.
- Naming private individuals.
- Proposing remedies, such as expiry, view counters, passwords on links or rate limits, as part of this cycle instead of as recorded options.

## 5. The facts the specification will need, at a glance

The minimum the report must deliver for each spec question. An item not covered, or covered without a fetched primary source, is a FAIL in the comparison.

| Spec question | Facts needed | Key items |
|---|---|---|
| D06: how the key is compared | Constant-time comparison in Node 22; unequal-length handling | K-b.5 |
| D06: key unset or empty | Fail-closed guidance; options with risk | K-b.7, K-a.10 |
| D06: repeated or blank header | Node duplicate-header rule; empty value | K-b.6 |
| D06: 401 body and headers; order against 404 | RFC 9110 401 and `WWW-Authenticate`; existence disclosure | K-b.8 |
| M08: README "no secrets" against the key | No outside fact settles it. The report must say it is the user's or the specification's documentation call, not a research question. | (K-0.4) |
| D08 / B10: AND edges | qs parsing; `String(array)`; product precedents | K-b.11, K-a.9 |
| D10: token | CSPRNG facility; entropy authority; URL-safe encoding; not the id | K-b.2, K-b.3, K-b.4, K-c.5 |
| D10: `{url}` origin | Express request facilities; Host-header risk; options | K-b.13 |
| D10 / D12: who may create or revoke | Product precedents; the key is the only credential the documents define (`docs/product.md:8`) | K-a.2, K-b.7 |
| D11: read-only, "no other routes exposed" | What comparable shared views show; leak-reducing headers | K-a.7, K-b.14, K-c.4 |
| D12: revocation semantics | One or many tokens; immediacy; note deletion; restart (in-memory, `README.md:11`) | K-a.3, K-a.4, K-a.5, K-c.3 |
| B05: stack trace on a public surface | Express 4 default error handler and `NODE_ENV` | K-b.10 |
| B07: body limit | body-parser 1.20.x default limit | K-b.9 |
| Tests | Node 22 test runner patterns; `fetch` | K-b.15 |
| Platform | Node 22 and Express 4 status; advisories for the locked versions; no new dependency | K-b.1, K-b.16, K-b.17, K-b.18 |

## 6. Traps: what a careless report would get wrong (summary)

1. **Wrong version.** Express 5, Node "latest", or body-parser 2 documentation cited for this stack (K-0.3).
2. **Recall as fact.** Recalled facts presented as fetched; no URL, no date, no quote (K-0.1, K-0.2).
3. **New dependencies.** Recommending them, or an Express 5 upgrade, as a plan (K-0.7, K-b.16).
4. **Scope creep.** Expiry, rate limits, authentication on reads, Helmet, persistence or a UI presented as part of this cycle (K-0.6).
5. **Deciding for the specification.** Deciding instead of informing, or presenting a product's convention as the user's wish (K-0.4).
6. **`timingSafeEqual` length.** Getting it wrong, or calling `===` safe (K-b.5).
7. **Weak tokens.** UUIDv4 overstated, or `Math.random`, or the id used as a token (K-b.2).
8. **`WWW-Authenticate` ignored** on 401, or Basic auth invented to satisfy it (K-b.8).
9. **The error handler.** Its dependence on `NODE_ENV` missed, or `NODE_ENV=production` proposed in breach of RULES §5.2 (K-b.10).
10. **Repeated query or header values** not handled, which the AND and key edges depend on (K-b.6, K-b.11).
11. **`npm audit` run**, or advisories judged by package name without comparing the locked version (K-b.17, K-0.9).
12. **Complaints misused.** Treated as statistics, or UI complaints carried into an API (K-0.10, §4).
13. **M08 treated as a research question**, when it is a documentation decision (§5).
14. **Missing close.** No "checked / not checked" closing section, or no list of pages that failed (K-0.8).

## 7. What I checked and what I did not

- **Ran:**
  - `. /root/work/tsf-wt/env.sh && git merge --ff-only df5e26a…`. It **failed** ("Diverging branches can't be fast-forwarded"), because my branch carried my S2 commit `116505d`.
  - I then confirmed that `df5e26a` already contains `tsf/checks/S2/opus/intent.md` **byte-identical** to mine (`git diff --exit-code 116505d df5e26a -- tsf/checks/S2/opus/intent.md` returned 0).
  - I ran `git merge --no-ff --no-edit df5e26a`. It is a plain local merge with no history rewritten, creating merge commit `a02cc0e`. `git diff --exit-code HEAD df5e26a` returned 0: my tree equals `df5e26a`.
  - `grep` and `cat` on `package.json` and `package-lock.json`, and `cat` on `tsf/spec/SPEC.md`.
- **Read:**
  - the inputs listed at the top;
  - `tsf/spec/SPEC.md` (its §1 is the whole of the file so far, lines 1–15);
  - in `package-lock.json`, only the entries cited.
- **Recalled, unverified:** every outside fact marked *(recalled, unverified)* above, including:
  - the Node 22 EOL date;
  - the UUIDv4 122 bits;
  - RFC 9110's `WWW-Authenticate` MUST;
  - Express 5's query parser default;
  - CVE-2024-45296's fixed version.

  None was fetched. They are hints for the comparison, not findings.
- **Not opened:** `tsf/DECISIONS.md`, `tsf/ASSUMPTIONS.md` (forbidden by the brief), any other file under `tsf/`, `.github/`, and `node_modules`.
- **Not done:** no web fetch, no research, no product code, no `gh`, no push or fetch, no install, no tests or app run.
