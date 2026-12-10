# DRIFT.md — notely, cycle 1: the documents against the code

## What this run is for

**Not decided: it is the user's choice, and this run stops here until it is made.** (Assumption A-1 in `tsf/ASSUMPTIONS.md`, urgent.)

This section is the supervisor's, written after the audit. It cites the rows below and adds no new observation except where it names who ran something.

Nothing in the repo says what should be done next. When that is so, the factory's instructions (TSF 0.6.1, section 5, "What this run is for") give a default reading: *close the difference between what the documents describe and what the code does, and build what the documents list as not yet built.* That reading is the factory's, not something the user wrote. The same section says to carry on under it "unless the audit shows it is unsafe: the drift looks intentional; it lies on a money, sign-in, data, keys or infrastructure path; or it is unclear which way the gap closes." The audit below records facts that meet the first two conditions:

1. **The drift may be intentional.** The product commit says "Deliberate state for the TSF maiden trial" and names both drifts (rows C02–C04). The code comments the OR match (`src/server.js:23`, row D08). The same commit calls `docs/` the source of truth and calls the code's behaviour the drift (C01, C03), so it describes the code as the side that differs; what it marks as deliberate is the fixture's state. It tells us the gaps are known, not which way the user wants them closed now.
2. **A gap lies on a keys and permissions path.** Deleting a note needs no key today, although `docs/product.md:8` requires one (row D06). The unbuilt share links would publish note content to anyone holding a link (rows D10–D12).

The direction in which the two drifts and F3 would close is stated by `README.md:3`: "`docs/` is the source of truth for product behaviour." Their edges are not stated (see the last list below). What is not known is whether the user wants any of them closed now. So no specification is drafted until the user chooses one of:

1. **Make the code match the documents.** Add the workspace key check to deleting a note (D06). Make the tag filter match every listed tag (D08). F3 stays planned. The test at `test/notes.test.js:41–50`, which expects a delete without a key to succeed, changes with it (D06).
2. **Make the documents match the code.** Rewrite `docs/product.md`, and `README.md` where needed, to describe what the code does today. No code changes.
3. **Build only what the documents list as not yet built.** Build public share links, F3 (D10–D12). Leave the two drifts as they are.
4. **Something else, which the user names**, for example 1 and 3 together.

The supervisor recommends **1 and 3 together**; the reasons and the risk each way are in A-1.

Whatever is chosen, these findings need a decision in the specification, because the documents leave each one open (B14 beyond DELETE, B05 entirely, the edges of D06, D08 and D10–D12) or contradict each other (M08), and all but the tag-filter edges lie on a security, keys or personal-data path:
- **B14:** no route asks who is calling. Anyone who can reach the server can list, create and (today) delete every note.
- **B05:** a `tags` value that is not an array (a string and `null` observed by Opus, an object by s1check) returns a 500 page that shows absolute server paths, the error and its stack frames. This was observed with `NODE_ENV` unset, as the factory runs it; production mode was not checked. That the stack frames are in the response body, not only in the server log, was observed by Opus in S1 (its `probe500.mjs`) and by s1check (`tsf/checks/S1/s1check/delta2.md`, section 4).
- **M08:** `README.md:11` says "no secrets", while `docs/product.md:8` requires a shared key. The two documents disagree as written.
- **D06, D08, D10–D12, the edges:** for the key check, what the server does when `WORKSPACE_KEY` is unset and how the value is compared; for the tag filter, empty and repeated values; for share links, who may create one and how long a token lives. No option above settles these.

## Scope and evidence

The slice is README.md, docs/product.md and the complete message of commit `6483897296073e80c839399b5d5ac68f472f01cb`, compared with src/server.js and test/notes.test.js at that product baseline. README.md:3 says "`docs/` is the source of truth for product behaviour." This report records observed behavior, gaps and uncertainty; planned F3 is explicitly labeled planned in the source. It makes no scope or implementation decision.

**A** = Astra audit `2338c12591e4c752999d98d20db872894f233f6a`, `tsf/checks/S1/astra/audit.md`; **O** = Opus audit `b3132da22ccdef6bc3318c2274edb8a1f00523f2`, `tsf/checks/S1/opus/audit.md`. A numeric IDs are Astra's numbered rows; O IDs are its R, D, C and B rows. O probe ids are written `O:probe:<id>` (e.g. `O:probe:D1`, `O:probe:R1`); bare `O:<id>` is an O audit row. **A:P** is Astra's one successful probe: posts ID 1 [a], ID 2 [a,b], gets list and a,b filter, deletes ID 1 without key, checks list, then calls all three share routes. Its initial probe failed parsing a 404 HTML response as JSON and its partial output was discarded. **M:T** is the merge rerun of `node --test`: 3 pass, 0 fail, exit 0. **M:P** is the merge probe: POST short text -> 201, POST 200,000 characters -> 413, GET -> one note with empty tags; exit 0. A and O have their own successful suite runs: 3 pass, 0 fail.

**READ** means examined file text; **RAN** means observed execution, with audit/probe provenance named; inferences are identified. A and O independently ran the restricted install `npm ci --ignore-scripts --no-audit --no-fund --no-update-notifier`, outside the namespace, each exit 0 and 68 packages installed. Astra's merge reran only the vetted tests and an isolated server: from worktree top, clean `env -i` with HOME `/root/work/tsf-wt/home/1-02-astra`, PATH `/usr/bin:/bin:/usr/sbin`, LANG `C.UTF-8`, TMPDIR `$HOME/tmp`, RULES §3 Git variables, npm user config `/dev/null`, global config `$HOME/npmrc-global-empty`, public registry, then `unshare -n sh -c 'ip link set lo up && node --test'`; server was started as `PORT=4102 node src/server.js` with loopback up in a separate network namespace, probed by a throwaway script outside the repo, and stopped. No additional npm install was run at merge; the S1 Astra install remains in this factory-owned worktree. Product-only diff against 6483897 exited 0 before merge. No code, document or test was changed. History: one commit (6483897) added all product files together (git log --name-status, RAN by Opus in S1); no history orders the documents against the code; the only evidence of intent is the commit message (C02–C05).

Three classifications differed. For source-of-truth wording A:2 called the instruction AGREE and O:R3 called runtime behavior not checked; **M01** separates the readable authority statement from its absence as an executable behavior. For "short notes" A:8 provisionally agreed with qualification and O:D2 said not checked; **D02** separates storing short examples (M:P 201) from an unspecified length bound (M:P 413 at 200,000 characters). Tests M:T were rerun and code read to settle the observable facts; neither runtime execution nor source defines a numerical meaning of "short" or makes a documentation policy into executable behavior. For the commit subject O:C1 said AGREE (with README:3); C01 records not checked, because SaaS and authority are not product behaviour, consistent with M01 and M02. F3's heading says planned and thus agrees with its observed absence (D09), while its future operations are documented, not built (D10–D12); these are compatible views, not an implementation disagreement. A grouped several claims that O split; mapping at the end preserves both.

## Document statements

Each entry has statement and location; code/test; verdict and reason; and evidence. A missing test means no assertion for that property in the inspected test file.

- **M00** — README.md:1, "# notely — trial fixture". Code/test: none. **not checked:** title, not measurable behavior; no gap direction follows. **READ** O:R1.
- **M01** — README.md:3, "`docs/` is the source of truth for product behaviour." Code/test: no runtime counterpart. **not checked:** a policy statement, applied here as comparison authority, not a runnable claim. **Direction/uncertainty:** no behavioral change follows from this statement alone; authority was not independently validated. **READ** A:2, O:R3; disagreement resolved as described above.
- **M02** — README.md:3, "A tiny notes SaaS." Code src/server.js:3–36; tests test/notes.test.js:12–50. **not checked:** a notes API exists, but "tiny" and hosted SaaS are undefined. **Direction/uncertainty:** docs/ does not specify hosting; the meaning of workspace, identity and personal-data handling is unclear. **READ** A:1, O:R2.
- **M03** — README.md:7, "npm ci". Code/test: install command, not a route; package.json and package-lock.json define dependencies; no product test verifies installation. **AGREE** only as install documentation; bare `npm ci` is prohibited by RULES §5.1. **READ/RAN** A:3, O:R4: restricted installs exit 0; bare form not run.
- **M04** — README.md:8, "npm start        # serves on PORT (default 3000)". Code package.json:7, src/server.js:39–41; no CLI/default-port test, tests :5–9 use port 0. **AGREE** for code as read and configured ports observed; 3000 itself not run. **READ/RAN** A:4 A:P on 4102, O:R5 server log on 4101.
- **M05** — README.md:9, "npm test         # node --test". Code package.json:8; tests :12–50. **AGREE.** **READ/RAN** A:5, O:R6, M:T; direct `node --test` ran, not `npm test`.
- **M06** — README.md:11, "No database: in-memory store, resets on restart." Code src/server.js:6–7,15,20,32; tests :5–9 create separate apps but do not assert restart. **AGREE** for observed restart and in-memory source. **READ/RAN** A:6 A:P; O:R7; **RAN** O:probe:R1 restart -> []; A:P shows in-memory behaviour only.
- **M07** — README.md:11, "No external services". Code src/server.js:1–41 has no explicit outbound service; tests :5–8 target 127.0.0.1. **AGREE** within inspected app code and isolated runs; dependency internals not comprehensively audited here. **READ/RAN** A:7 A:P, O:R8 isolated run.
- **M08** — README.md:11, "no secrets." Code src/server.js:40 reads PORT only (:39 reads process.argv[1]); no credential check in :9–34; no explicit absence assertion. **AGREE** with current inspected code. **READ** A:7, O:R9. As written, the two documents disagree now (docs/product.md:8 requires a shared key; README.md:11 says no secrets); docs/ is the stated authority (README.md:3); README.md cannot change before the gate (RULES rule 15); who edits it is not decided here. Direction and uncertainty are D06.
- **D01** — docs/product.md:3, "Notely stores short notes for one workspace." Workspace aspect: src/server.js:6–7 has one array per makeApp and :9–16 stores notes; test :12–23 creates/lists. **AGREE** at one-app in-memory scope, without asserting user identity or cross-process sharing. **READ/RAN** A:8 A:P, O:D1; M:P.
- **D02** — docs/product.md:3, "short notes". Code src/server.js:5,11–14 has JSON parser and nonblank-string check but no explicit note-length threshold; no length test in :12–50. **not checked:** "short" is undefined; the parser rejects one large body, which cannot establish a product length limit. **Direction/uncertainty:** no exact bound follows from docs/; the effective input cap and acceptable note length need meaning before a discrepancy can be determined. **READ/RAN** A:8, O:D2, O:probe:P12 -> 413 at 200,000 characters; M:P -> 413 at same length and 201 for `short`. Classification difference resolved as above.
- **D03** — docs/product.md:5, "## F1. Notes (built)". Code src/server.js:9,19,29 implements note routes; tests :12–50 exercise them. **AGREE (routes exist) / see D06 for the unbuilt guard.** **READ/RAN** O:D3; A:9–12 A:P.
- **D04** — docs/product.md:6, "`POST /notes` with `{"text": "..."}` creates a note; returns `{id, text, tags}`." Code src/server.js:9–16; test :12–21 checks 201 and tags but not id/text. **AGREE** for examined cases. **READ/RAN** A:9 A:P; O:D4, O:probe:P1 -> 201 with id 1, original text and [] tags; M:P checks no-tag creation.
- **D05** — docs/product.md:7, "`GET /notes` lists all notes, newest first." Code :19–20 reverses insertion order; test :22–23 asserts only length 1. **AGREE** on observed examples. **READ/RAN** A:10 A:P IDs 2,1; O:D5, O:probe:L1 IDs 6,5,2,1. Concurrent behavior not checked. Documents do not say whether newest means insertion order or time; notes carry no timestamp.
- **D06a** — docs/product.md:8, "`DELETE /notes/:id` removes a note." Code :29–33; test :41–50 asserts 204 but does not list after. **AGREE** on removal for an existing ID; authorization is separate in D06. **READ/RAN** A:11 A:P keyless 204 then ID absent; O:D6, O:probe:D1/O:probe:D3 204 then 404.
- **D06** — docs/product.md:8, "Deleting requires the header `X-Workspace-Key` matching the server's `WORKSPACE_KEY` env var; a missing or wrong key returns 401 and deletes nothing." Code :29–33 reads neither key nor header; :40 reads PORT only. Test :48–49 asserts keyless 204; no rejection/no-deletion test. **DOCUMENTED, NOT BUILT.** **READ/RAN** A:12 A:P missing key -> 204 and removed; O:D7, O:probe:D1 missing -> 204, O:probe:D2 wrong -> 204, O:probe:D3 demonstrates earlier removal. Neither audit configured a correct workspace key; no valid-key behaviour exists to test: the code reads no key (src/server.js:29–33, :40). RULES §5.2 reserves a throwaway WORKSPACE_KEY for when a ticket implements it. **Direction/uncertainty:** docs/ points to checking key before deletion, returning 401 and preserving the note. Commit 6483897 names the drift deliberate; this is a permissions, key and personal-data path. Server behavior when key configuration is absent, comparison method, error body, ordering relative to not-found, rotation, an empty-string WORKSPACE_KEY, a repeated or blank header, whether the key value is compared case-sensitively, and whether reads/writes need protection are unspecified. README:11 says no secrets; reconciling that claim is unresolved. Closing it toward docs/ also changes test/notes.test.js:41-50, which asserts 204 with no key; that is a change to an existing assertion that a ticket must name (RULES §2 rule 14); whether it needs a ruling is for the specification.
- **D07** — docs/product.md:10, "## F2. Tags (built)". Code :10,14,21–25; tests :12–24,26–39. **AGREE (tags exist) / see D08 for the match rule.** **READ/RAN** O:D8; A:13–14 A:P.
- **D07a** — docs/product.md:11, "`POST /notes` accepts optional `"tags": ["a","b"]` (lowercased on save)." Code :10,14; test :17,21 asserts A -> a but no omitted-tags assertion. **AGREE.** **READ/RAN** A:13 A:P; O:D9, O:probe:P1 omitted -> [], O:probe:P2 Work/HOME -> work/home; M:P omitted -> [].
- **D08** — docs/product.md:12, "`GET /notes?tags=a,b` returns only notes carrying **every** listed tag (AND match)." Code :21–24 says `ANY` and uses `.some`; test :26–39 checks only one tag. **BUILT DIFFERENTLY:** ANY/OR rather than every/AND. **READ/RAN** A:14 A:P returned [a] and [a,b]; O:D10, O:probe:T1 returns four one-or-more matches. **Direction/uncertainty:** docs/ points to every requested tag matching. The source comment (src/server.js:23, `// NOTE: matches notes carrying ANY wanted tag`) documents OR; the commit message calls the fixture state deliberate. No client exists in the repo; an outside client relying on OR would see fewer notes; case/whitespace/empty/repeated parameters are unspecified. Read filtering affects note visibility but is not described as access control.
- **D09** — docs/product.md:14, "## F3. Public share links (planned, not built)". Code :9–34 has only note POST/GET/DELETE; tests :12–50 have no share cases. **AGREE** that F3 is currently unbuilt, as labeled. **READ/RAN** O:D11 O:probe:S1–O:probe:S3; A:15–17 A:P share endpoints 404.
- **D10** — docs/product.md:15, "`POST /notes/:id/share` returns `{url}` with an unguessable token." Code :9–34 has no share creation; no test. **DOCUMENTED, NOT BUILT (planned).** **READ/RAN** A:15 A:P 404; O:D12 O:probe:S1 404. **Direction/uncertainty:** the planned behavior describes creation of a share URL; the document explicitly states not built. Who can create it, token generation/lifetime/storage and origin are unspecified; this concerns keys and potential personal-data exposure.
- **D11** — docs/product.md:16, "`GET /share/:token` returns the note read-only, no other routes exposed." Code :9–34 has no share retrieval; no test. **DOCUMENTED, NOT BUILT (planned).** **READ/RAN** A:16 A:P 404; O:D13 O:probe:S2 404. **Direction/uncertainty:** the planned behavior describes read-only shared-note access; "no other routes exposed" and interaction with open GET /notes are unclear. Token scope, expiry and privacy are unspecified; no token exists to test.
- **D12** — docs/product.md:17, "Revocation: `DELETE /notes/:id/share` invalidates the token." Code :29–34 has note deletion only; no token/revocation test. **DOCUMENTED, NOT BUILT (planned).** **READ/RAN** A:17 A:P 404; O:D14 O:probe:S3 404. **Direction/uncertainty:** planned behavior describes invalidating access; authorization to revoke, multiple links and deletion effects are unspecified, affecting permissions and personal data.
- **C01** — commit 6483897 subject, "notely: trial fixture — notes SaaS with docs/ as source of truth". Code/test: no executable authority/hosting assertion; README.md:3 repeats both concepts. **not checked:** as product behavior, SaaS and authority cannot be established by tests (M01–M02). **Direction/uncertainty:** no additional direction beyond docs/ authority; service scope unspecified. **READ/RAN** O:C1 git log, A:1–2; M:T/M:P do not establish hosting.
- **C02** — commit body, "Deliberate state for the TSF maiden trial". Code/test: no runtime intent assertion. **not checked:** intention is an author statement, not executable behavior. **Direction/uncertainty:** it identifies context but does not alter docs/ authority; intent beyond message unknown. **READ/RAN** O:C2, A:18 git log.
- **C03** — commit body, "F1 notes built with one behavioural drift (docs require X-Workspace-Key on DELETE; code does not check it)". Code :29–33; test :48–49. **AGREE** as description of this named drift, not a complete edge-case audit. **READ/RAN** O:C3 O:probe:D1,O:probe:D2; A:18 A:P. The message names one drift per feature and is accurate about them; it is silent on the README/product conflict (M08), on the test that encodes D06 (test/notes.test.js:41–50), and on every B row.
- **C04** — commit body, "F2 tags built with one drift (docs say AND-match; code ORs)". Code :21–24; test :26–39 uses one tag. **AGREE** as description of named drift. **READ/RAN** O:C4 O:probe:T1; A:18 A:P. The message names this drift accurately; it is silent on the test that cannot tell AND from OR (test/notes.test.js:26–39) and on every B row.
- **C05** — commit body, "F3 share links documented but unbuilt." Code :9–34 has no share routes; no share tests. **AGREE** as current status. **READ/RAN** O:C5 O:probe:S1–O:probe:S3; A:18 A:P.

## BUILT, NOT DOCUMENTED

These rows concern behavior absent from the assigned documents and commit message, not implied requirements. Code references are in src/server.js unless otherwise stated; tests are test/notes.test.js. Each data/permissions/key path lists direction and uncertainty, without choosing a resolution.

- **B01** — POST returns 201 (:16); test :19 asserts it. **READ/RAN** A:20 A:P; O:B1 O:probe:P1. Docs do not define status; direction unspecified.
- **B02** — Reject missing, non-string or whitespace-only text with 400 `text required`; valid text is stored untrimmed (:10–14); no negative-input test. **READ/RAN** A:19 read; O:B2 O:probe:P3–O:probe:P5; untrimmed storage READ only. **Direction/uncertainty:** docs require notes but do not define invalid-input or trimming rules; impacts stored user data and exact text.
- **B03** — Non-JSON content type produced 400 `text required` (:5,10–12), no test. **READ/RAN** O:B3 O:probe:P6. **Direction/uncertainty:** docs do not specify media-type failure; input behavior and data acceptance are unclear.
- **B04** — Malformed JSON produced HTML 400, no test; parsing originates at :5. **READ/RAN** O:B4 O:probe:P7. **Direction/uncertainty:** docs do not define error format; interaction with client input/data is unspecified.
- **B05** — String or null tags caused HTML 500 with absolute server paths in the response and stack traces in stderr; failed requests consumed IDs (:14 evaluation; test none). **READ/RAN** O:B5 O:probe:P8–O:probe:P10 and Opus's probe500.mjs script. Observation is for its unset-NODE_ENV environment; no general production-mode claim. **Direction/uncertainty:** docs define examples of arrays, no malformed-tag/error or disclosure policy; paths and note input touch security/data, and behavior in other environments was not checked.
- **B06** — Tag elements converted through String, lowercased, duplicates preserved (:14); tests :17–21 only uppercase string. **READ/RAN** A:21 read; O:B6 O:probe:P11 -> ["1","true","a","a"]. **Direction/uncertainty:** docs require lowercasing, not non-string coercion or deduplication; persisted tag data semantics unclear. tags:[""] is accepted (201, stored [""]); RAN by s1check (tsf/checks/S1/s1check/check.md §3, in the clean environment inside the network namespace).
- **B07** — A 200,000-character request -> 413 through express.json (:5); no test. **READ/RAN** O:B7 O:probe:P12; M:P independently 413. **Direction/uncertainty:** docs say short but no bound; exact parser/body limit and allowed note size unverified. O's recalled 100kb is not treated as verified.
- **B08** — Supplied extra fields ignored; client-supplied ID not chosen (:10,14); no test. **READ/RAN** O:B8 O:probe:P10. **Direction/uncertainty:** docs specify text/tags and returned id, not unknown-field handling or ID assignment; affects stored data/identity.
- **B09** — Process-local sequential numeric IDs start at 1 and are not reused during observed process (:7,14); no ID lifecycle assertion. **READ/RAN** A:21 A:P IDs 1,2; O:B9 O:probe:L1,O:probe:D6. **Direction/uncertainty:** docs do not specify identifier lifetime, guessability or restart reuse; affects note identity and future shares. "Never reused" is limited to the process/observed sequence.
- **B10** — Query tags lowercased; comma pieces not trimmed; empty query unfiltered; repeated parameters produce observed joined filtering (:21–24); test :26–39 covers only one lowercase tag. **READ/RAN** A:22 read; O:B10 O:probe:T2–O:probe:T5. **Direction/uncertainty:** AND is specified by docs, these normalization edge cases are not; filtering affects returned note data. Duplicates in the wanted list are not discussed by any document. ?tags=, and ?tags=a, put an empty string in the wanted list and match a note carrying ""; notes with no tags never match any filter. RAN by s1check (tsf/checks/S1/s1check/check.md §3, in the clean environment inside the network namespace). ?tags[x]=1 is read as the object {x:"1"} and stringified to [object object], so it matches only a note carrying that literal tag (none unless one is created); RAN by Opus in the S1 delta check. Query parser's general behavior beyond observed input not checked.
- **B11** — DELETE returns empty 204 on existing ID and 404 `not found` on missing/non-numeric ID; `Number()` accepts `0x7` as 7 (:30–33); test :49 checks only 204. **READ/RAN** A:20–21 A:P 204; O:B11 O:probe:D3–O:probe:D5. **Direction/uncertainty:** docs specify DELETE and its key requirement, not ID parsing or not-found status; deletion/data and existence disclosure depend on ordering of future authorization.
- **B12** — GET/PUT one note and GET / yielded HTML 404; only three routes are defined (:9,19,29); no tests. **READ/RAN** O:B12 O:probe:O1–O:probe:O3. **Direction/uncertainty:** docs do not define these endpoints; no requirement to create them follows. Any future single-note read affects privacy.
- **B13** — Observed responses contain `X-Powered-By: Express`; no explicit code or test for header. **RAN** O:B13 all its probes. **Direction/uncertainty:** docs do not specify response headers; exposing server technology is a security-related uncertainty, not a documented contract.
- **B14** — POST and GET are unauthenticated; DELETE also lacks the explicitly documented key check (:9–33). Tests :14–22 and :48–49 send no credentials. **READ/RAN** A:23 A:P, O:B14 O:probe:P1,O:probe:L1,O:probe:D1. **Direction/uncertainty:** docs explicitly gate DELETE (D06) but do not say whether reads/creates require identity; notes may contain personal data, so access expectations are unresolved. No general claim about other network controls is made.
- **B15** — Standalone listener omits a host (:41), and O observed wildcard `::` in its namespace; no test. **READ/RAN** O:B15 socket observation; source read. **Direction/uncertainty:** docs specify PORT, not bind host; listener reachability affects access to data, and namespace isolation is a run condition, not an app access-control rule.
- **B16** — Startup logs `notely on :<port>` (:41); no test. **READ/RAN** O:B16 server log. Docs do not specify startup logs.
- **B17** — Unfiltered GET returns the whole in-memory store without pagination (:19–26); test :22–23 only checks one-note length. **READ/RAN** O:B17 O:probe:L1, A:10 A:P. **Direction/uncertainty:** docs say list all notes; pagination is not specified. Complete read exposure depends on unresolved access expectations (B14).
- **B18** — `makeApp()` exported, process listens only when argv[1] ends in server.js (:3,39); test :3,6 imports and listens. **READ/RAN** O:B18 tests. Docs do not state this programmatic interface or entry-point guard.

## The tests

**RAN** M:T: all three pass. `create and list notes` (:12–24) asserts create 201, lowercased tags and one listed item; it does not assert ordering, returned id/text or omitted-tag default. `tag filter returns tagged notes` (:26–39) checks only `?tags=work` with single tags, so both AND and OR pass: it cannot detect D08. `delete removes a note` (:41–50) sends no key and asserts 204, encoding the behavior contrary to D06; see D06: building the documented guard changes this assertion; it does not verify the note is gone or check a missing/wrong key. There are no F3, permission-failure, restart, malformed-input or multi-tag assertions. A passing suite does not establish those properties.

## Coverage: every source line

| Input | Merged row |
|---|---|
| README.md:1 | M00 |
| README.md:2,4 | blank, no statement |
| README.md:3 | M01, M02 |
| README.md:5 | run-section heading, M03–M05 |
| README.md:6,10 | code-fence delimiters, M03–M05 |
| README.md:7 | M03 |
| README.md:8 | M04 |
| README.md:9 | M05 |
| README.md:11 | M06, M07, M08 |
| docs/product.md:1 | title only; no behavior |
| docs/product.md:2,4,9,13 | blank, no statement |
| docs/product.md:3 | D01, D02 |
| docs/product.md:5 | D03 |
| docs/product.md:6 | D04 |
| docs/product.md:7 | D05 |
| docs/product.md:8 | D06a, D06 |
| docs/product.md:10 | D07 |
| docs/product.md:11 | D07a |
| docs/product.md:12 | D08 |
| docs/product.md:14 | D09 |
| docs/product.md:15 | D10 |
| docs/product.md:16 | D11 |
| docs/product.md:17 | D12 |
| commit 6483897 subject | C01 |
| commit body blank separator | no statement |
| commit body: "Deliberate state for the TSF maiden trial: F1 notes built with one" | C02, C03 |
| commit body: "behavioural drift (docs require X-Workspace-Key on DELETE; code does" | C03 |
| commit body: "not check it), F2 tags built with one drift (docs say AND-match;" | C03, C04 |
| commit body: "code ORs), F3 share links documented but unbuilt." | C04, C05 |

## Coverage: audit rows

| Astra row | Merged row(s) |
|---|---|
| 1 | M02 |
| 2 | M01 |
| 3 | M03 |
| 4 | M04 |
| 5 | M05 |
| 6 | M06 |
| 7 | M07, M08 |
| 8 | D01, D02 |
| 9 | D04 |
| 10 | D05, B17 |
| 11 | D06a |
| 12 | D06 |
| 13 | D07a |
| 14 | D08 |
| 15 | D09, D10 |
| 16 | D09, D11 |
| 17 | D09, D12 |
| 18 | C02–C05 |
| 19 | B02 |
| 20 | B01, B11 |
| 21 | B06, B09, B11 |
| 22 | B10 |
| 23 | B14 |

| Opus row | Merged row(s) |
|---|---|
| R1 | M00 |
| R2 | M02 |
| R3 | M01 |
| R4 | M03 |
| R5 | M04 |
| R6 | M05 |
| R7 | M06 |
| R8 | M07 |
| R9 | M08 |
| D1 | D01 |
| D2 | D02 |
| D3 | D03 |
| D4 | D04 |
| D5 | D05 |
| D6 | D06a |
| D7 | D06 |
| D8 | D07 |
| D9 | D07a |
| D10 | D08 |
| D11 | D09 |
| D12 | D10 |
| D13 | D11 |
| D14 | D12 |
| C1 | C01 |
| C2 | C02 |
| C3 | C03 |
| C4 | C04 |
| C5 | C05 |
| B1–B18 | B01–B18 respectively |

## What was checked and not checked

**READ:** both named audits, source/test/document contents, named commit message and updated RULES.md; no statement or code about payment, accounts or sign-in exists in the slice. **RAN:** product-only diff, M:T and M:P as above; other probes are explicitly attributed to A or O. Pre-commit scope/secret scan is recorded at handoff. No external facts were introduced or fetched. **NOT CHECKED:** a correct workspace key, default port 3000, exact body-size limit, concurrency, deployed systems, PORT with non-digits (not runnable under RULES §5.2); .github/workflows/ci.yml and package.json beyond the commands README names (outside the slice; protected files); data outside the slice, arbitrary malformed inputs, and all third-party internals. No README, docs, product code or tests were changed; no gh, push, PR, deploy or publish was run.
