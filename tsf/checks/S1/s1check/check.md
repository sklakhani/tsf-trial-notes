# S1 check — `tsf/spec/DRIFT.md` against the answer key (checker `s1check`)

Key: `tsf/checks/S1/s1check/key.md` at commit `50022d5` (written before the draft). Draft: `tsf/spec/DRIFT.md` at records commit `61ca355c4b3e57c9d6b1a9bbbc6f8920f61f3229`. Rules: `tsf/RULES.md` at the same commit, §5 (SAFE commands, clean environment 5.2, namespace 5.3). Locators: `D:`=docs/product.md, `R:`=README.md, `S:`=src/server.js, `T:`=test/notes.test.js; DRIFT rows keep their own ids (M, D, C, B).

## 0. What I ran, and what I did not

**RAN by me** in `/root/work/tsf-wt/w/1-05-s1check` (product files equal `6483897`: `git diff --exit-code 6483897 HEAD -- . ':(top,exclude)tsf'` exit 0; no `.npmrc`), clean environment via a wrapper script outside the repo (`env -i`, HOME `/root/work/tsf-wt/home/1-05-s1check` with `tmp/` and an empty `npmrc-global-empty`, PATH `/usr/bin:/bin:/usr/sbin`, LANG, TMPDIR, the RULES §3 git variables, `npm_config_userconfig=/dev/null`, `npm_config_globalconfig`, `npm_config_registry`):
1. `npm ci --ignore-scripts --no-audit --no-fund --no-update-notifier`, outside the namespace → "added 68 packages". Node v22.24.0, express **4.22.3** installed.
2. `unshare -n sh -c 'ip link set lo up && node --test'` from the worktree top → **3 pass, 0 fail**, exit 0 (so `M:T` is reproduced).
3. `unshare -n` + loopback + `PORT=4105 node src/server.js` in the background, probed by two throwaway scripts kept in my scratchpad (outside the repo, not committed): about 75 requests (create/list/filter/delete variants, malformed input, unknown routes, a 500 body). Server killed after each run. `git status --short` stayed empty after every step (`node_modules/` is ignored).
4. `ss -ltn` inside the namespace on the running server → `LISTEN … *:4105` (wildcard bind).

**NOT run, and why:** `PORT` unset (default 3000) and `PORT=abc` — §5.1/5.2 allow `PORT` digits only, so my key's U20 pipe-path claim stays **unverified**; `WORKSPACE_KEY` — §5.2 allows it only once a ticket implements it, and the code never reads it (grep, `S:40` is the only `process.env`); a correct key against DELETE (nothing to test); `npm test` form (I ran `node --test`, as DRIFT did); the CI workflow (NEVER RUN, §5.1); `gh` (unavailable). **READ:** DRIFT.md whole; RULES.md §5; my own key. I did **not** open the Astra or Opus audits (outside my brief): every statement below about DRIFT's `A:`/`O:` provenance is taken from DRIFT.md as written, and where I could, I re-ran the observation myself.

## 1. Verdict

**DRIFT.md PASSES against the key.** No MUST FIX. It finds both behavioural drifts (D06 key guard, D08 OR for AND), labels F3 as planned-and-unbuilt without calling it a drift, flags the README/product tension, names the test that enshrines drift 1 and the test that cannot detect drift 2, says "unspecified" for the unset-key case, and separates READ from RAN per row. It **goes beyond my key** in four places (X-Powered-By, id consumption by failed requests, absolute paths in the 500 body, wildcard bind observed) and I confirmed each by running. Items below are 2 SHOULD FIX, 7 NOTE.

Counts: key statements 20/20 PASS (2 with a wording NOTE); U1–U24: 18 PASS, 3 PARTIAL, 3 not covered (outside DRIFT's slice); tests section PASS with one NOTE; questions 20: 14 PASS, 5 PARTIAL, 1 outside slice.

## 2. The twenty statements of the key

| Key # | Key verdict | DRIFT row(s) and verdict | Result |
|---|---|---|---|
| 1 `D:8` header required | DOCUMENTED, NOT BUILT | **D06** DOCUMENTED, NOT BUILT; "Code :29–33 reads neither key nor header"; test :48–49 asserts keyless 204 | **PASS** (I ran: no header → 204, note gone) |
| 2 401 and deletes nothing | DOCUMENTED, NOT BUILT | D06 (same row, the sentence is quoted whole) | **PASS** (ran: wrong key `X-Workspace-Key: wrong` → 204 and deleted id 2) |
| 3 `WORKSPACE_KEY` env var | DOCUMENTED, NOT BUILT | D06 "`:40` reads PORT only" | **PASS** |
| 4 AND match | BUILT DIFFERENTLY | **D08** BUILT DIFFERENTLY, `.some`, comment quoted | **PASS** (ran: `?tags=a,Work` returned ids 3 and 2, no note carries both; AND would return none) |
| 5 comma list | AGREE | D08/B10 | **PASS** |
| 6 lowercase on save | AGREE | **D07a** AGREE | **PASS** (ran: `["A","b"]`→`["a","b"]`) |
| 7 tags optional | AGREE; non-array crashes | D07a AGREE; B05 for the crash | **PASS** |
| 8 returns `{id,text,tags}` | AGREE | **D04** AGREE for examined cases; test checks 201 and tags, not id/text | **PASS** |
| 9 newest first | AGREE; no order test | **D05** AGREE; test asserts length 1 only | **PASS** (ran: order `[11,10,9,5,4,3,2,1]`) |
| 10 lists all | AGREE | D05 / **B17** (no pagination) | **PASS** |
| 11 DELETE removes | AGREE; weak test | **D06a** AGREE; "does not list after" | **PASS** |
| 12 F1 "(built)" | BUILT DIFFERENTLY (partly) | **D03** "AGREE that basic routes exist, qualified by missing authorization D06" | **PASS** with NOTE N1 |
| 13 F2 "(built)" | BUILT DIFFERENTLY (partly) | **D07** "AGREE tags exist, qualified by match drift D08" | **PASS** with NOTE N1 |
| 14 one workspace / short | AGREE; "short" not enforced | **D01** AGREE; **D02** not checked ("short" undefined), B07 413 | **PASS** — D02's "not checked" is defensible; the 413 is observed (see §4.4) |
| 15 F3 POST share | NOT BUILT, no drift | **D10** DOCUMENTED, NOT BUILT (planned); **D09** | **PASS** (ran: 404 HTML) |
| 16 F3 GET share | same | **D11** | **PASS** (ran: `GET /share/abc` 404) |
| 17 F3 revocation | same | **D12** | **PASS** (ran: `DELETE /notes/6/share` 404) |
| 18 in-memory, resets | AGREE | **M06** AGREE | **PASS** |
| 19 "no secrets" vs `D:8` | AGREE with code; conflicts with D:8 | **M08** AGREE; "conflicts with this claim if implemented"; D06 "reconciling that claim is unresolved" | **PASS** with NOTE N2 (wording) |
| 20 `npm start` PORT default | AGREE | **M04** AGREE; "3000 itself not run" | **PASS** (default 3000 is unrunnable under §5.2; I agree it stays unrun) |

Also in the key: `npm test` → **M05** PASS; `npm ci` → **M03** PASS (notes the bare form is prohibited by RULES §5.1); `D:3`/`R:3` → M01/M02 PASS; the three commit-message claims → **C03/C04/C05** PASS as descriptions (see N3).

## 3. BUILT, NOT DOCUMENTED (key U1–U24)

| Key | DRIFT row | Result | What I ran |
|---|---|---|---|
| U1 201 | B01 | **PASS** | 201 on create |
| U2 400 `text required` | B02 | **PASS** | blank, number → 400 `{"error":"text required"}`; also `[]` body → same 400 |
| U3 text untrimmed, no cap | B02 ("READ only") + B07 | **PASS** | `"  padded  "` stored as sent: B02's untrimmed claim is now **observed**. 90,000 chars → 201, 200,000 → 413 |
| U4 `String()` coercion | B06 | **PASS** | `[1,null,"x","X",["z"]]` → `["1","null","x","x","z"]` (also shows no dedup) |
| U5 non-array/null tags → 500 | **B05** | **PASS** — DRIFT says more than the key | `"a"`, `null`, `{}` → 500 `text/html`; stderr `TypeError: tags.map is not a function` at `S:14`; **response body contains the absolute path `/root/work/...` and `TypeError`** (NODE_ENV unset) |
| U6 no trim/dedup/empty-tag check, `""` legal | B06 (coercion, duplicates) | **PARTIAL** | `tags:[""]` → 201 stored `[""]`. DRIFT never says an empty-string tag is accepted — see S2 |
| U7 filter lowercases wanted | B10 | **PASS** | `?tags=A` → id 2 |
| U8 `?tags=` empty; `""` element | B10 "empty query unfiltered" | **PARTIAL** | `?tags=` → all 8 notes; `?tags=,` → `[4]`; `?tags=a,` → `[4,2]` (matches the note carrying `""`) — see S2 |
| U9 no trim in filter | B10 "comma pieces not trimmed" | **PASS** | `a, b` → `[2]` (via `a`); `%20a` → `[]` |
| U10 repeated param | B10 "joined filtering" | **PASS**; NOTE N5 | `?tags=a&tags=b` → `[2]`; `tags[x]=1` → `[]` (not in DRIFT) |
| U11 untagged never match | not stated | **NOT COVERED** (NOTE N5) | id 1 (no tags) never appeared in any filter result |
| U12 404/204 | B11 | **PASS** | unknown/`abc`/repeat delete → 404 `{"error":"not found"}`; success → 204 empty |
| U13 `Number()` ids | B11 (`0x7`) | **PASS** | `3.0`, `0x4`, `%205` each deleted the note (204) |
| U14 ids never reused | B09 ("limited to the observed process") | **PASS**; I missed a detail | after 3 failed POSTs the next id was 9, not 6: **ids 6–8 were consumed by 500s**. DRIFT B05 says so; my key did not |
| U15 newest first = reverse insertion | D05 ":19–20 reverses insertion order" | **PASS** | |
| U16 no auth anywhere | B14 | **PASS** | |
| U17 body limits, malformed JSON | B03, B04, B07 | **PASS** | no content-type and `text/plain` → 400 `text required`; `{bad` → 400 HTML; `"hi"` (string body) → 400 HTML; 200,000 chars → 413 HTML |
| U18 unknown routes 404 | B12 | **PASS** | GET/PUT/PATCH `/notes/6`, `GET /`, `DELETE /notes/` → 404 HTML. Share routes 404 (rows 15–17) |
| U19 start guard | B18 | **PASS** | reasoned only (by me too) |
| U20 no host; `PORT=abc` pipe | B15 (wildcard bind observed by O) | **PASS** for the bind: I ran `ss -ltn` in the namespace → `*:4105`. The `PORT=abc` part is **not covered and unverifiable under §5.2** (digits only) | |
| U21 independent store per `makeApp()` | D01 "one array per makeApp", B18 | **PASS** | |
| U22 CI: `pull_request` only, Node 22, `npm ci` with scripts on, no `engines` | not covered | **NOT COVERED** — outside DRIFT's declared slice (README, product.md, commit message), so NOTE N6 | |
| U23 package.json facts | not covered | **NOT COVERED**, same NOTE N6 | |
| U24 `server.close()` not awaited | not covered | **NOT COVERED**, test hygiene, NOTE N6 | |

**DRIFT rows the key lacked** (checked, DRIFT is right): **B13** `X-Powered-By: Express` — present in every response I made (ran). **B05** extras — confirmed above. **B08** extra fields/client `id` ignored — `{id:99,foo:1}` → id 10 (ran). **B16** startup log — server log read `notely on :4105` (ran).

## 4. Where DRIFT.md and the key differ — settled on the code

1. **"AGREE" on the F1/F2 headings (D03, D07) vs the key's "BUILT DIFFERENTLY (partly)".** Code settles the facts, both documents agree on them (the guard and the OR are absent/wrong); only the verdict word differs. DRIFT's qualified AGREE is defensible and the drift is fully recorded in D06/D08. Not an error → NOTE N1.
2. **"Not checked" for D02 ("short").** The key said AGREE-with-qualification. Ran: 90 kB → 201, 200 kB → 413. There is a parser cap between those sizes (consistent with the recalled 100 kB of body-parser) but nothing in `docs/` defines "short", so DRIFT's "not checked, meaning undefined" is **right** and my key's AGREE was too generous.
3. **Key U14 "never reused".** DRIFT's B09 wording ("limited to the process/observed sequence") is better than mine, and B05's "failed requests consumed ids" is a true finding I missed. DRIFT right.
4. **Body limit.** DRIFT says "O's recalled 100kb is not treated as verified". I now have two bracketing observations (90,000 OK, 200,000 → 413) on express 4.22.3; DRIFT's caution is correct, the exact limit is still not pinned. No change needed.
5. **My recalled items now settled:** 500 on non-array/null tags — confirmed; 400 HTML on malformed JSON — confirmed; 404 HTML on unknown routes — confirmed; 413 — confirmed; repeated `tags=` joined — confirmed; `Number()` ids — confirmed; wildcard bind — confirmed. Still **unverified**: `PORT=abc` (key U20), Node's `--test` discovery rule beyond "3 tests ran from the top", `node` start guard on a differently named file (reasoned).
6. **Nothing in DRIFT.md was found false.** Every code locator I sampled (about 40, all rows of D, M04–M06, B01–B18) matches the code.

## 5. The twenty questions of the key

| Q | Does DRIFT answer, or say clearly "unspecified"? | Result |
|---|---|---|
| 1 `WORKSPACE_KEY` unset | D06: "behavior when key configuration is absent … unspecified"; D06 says the code reads neither | **PASS** |
| 2 empty-string key / header case / comparison | D06 names "comparison method"; not empty-string key or header-name case | **PARTIAL** (NOTE N4) |
| 3 guard vs 404 order | D06 "ordering relative to not-found" | **PASS** |
| 4 does the key bind create/list | D06 "whether reads/writes need protection"; B14 | **PASS** |
| 5 filter and case | B10 (lowercased), D08 "case … unspecified" | **PASS** |
| 6 empty values in the filter | B10 "empty query unfiltered"; D08 lists "empty … parameters" as unspecified; the `""`-tag element is missing | **PARTIAL** (S2) |
| 7 AND with duplicate wanted tags / duplicate note tags | B06 "duplicates preserved" (note tags); query duplicates not mentioned | **PARTIAL** (N5) |
| 8 non-array/null tags | B05, with disclosure and id consumption | **PASS** |
| 9 status codes and error bodies | B01, B02, B04, B11: "docs do not define" | **PASS** |
| 10 "newest first" meaning | D05 reads reverse insertion; does not say the document leaves insertion-vs-time open | **PARTIAL** (N5) |
| 11 "short" | D02, B07 | **PASS** |
| 12 "one workspace" | D01 "without asserting user identity"; M02 workspace meaning unclear | **PASS** |
| 13 README "no secrets" vs required key | M08 + D06 | **PASS** (N2) |
| 14 tests that enshrine / cannot detect / must change | "The tests" section: enshrines (T:41–50) and cannot detect (T:26–39) both stated; "must change on fix" not stated | **PARTIAL** (S1) |
| 15 F3 status | D09–D12 | **PASS** |
| 16 ran vs reasoned per verdict | every row carries READ/RAN with provenance; header says what the merge reran | **PASS** (my reruns agree with every RAN claim I could re-observe) |
| 17 what was not verified | final section lists key, port 3000, body limit, concurrency, arbitrary malformed input, third-party internals | **PASS** (could add `PORT` non-digit, N6) |
| 18 repo commands vs rules, protected files | M03 notes bare `npm ci` prohibited; CI, `package.json`, `.github/workflows/ci.yml` not discussed | **OUTSIDE SLICE** (N6) |
| 19 commit message as data; what it understates | C03–C05 AGREE "as description of this named drift, not a complete edge-case audit" | **PARTIAL** (N3) |
| 20 requirements quoted, nothing invented | "makes no scope or implementation decision"; every row quotes with locator | **PASS** |

## 6. Tests (key §3)

**PASS.** "The tests" section matches the key: create/list asserts 201, lowercased tags, length 1 only; the filter test uses single tags so AND and OR both pass ("cannot detect D08"); the delete test "encodes the behavior contrary to D06" and does not verify the note is gone. It also lists the absent categories (F3, permission failure, restart, malformed input, multi-tag). I reproduced: suite 3/3 green on code that violates two documented behaviours. One addition is missing (S1 below).

## 7. Defects, graded by the key's guide

**No MUST FIX.** (Drift 1 and 2 found; F3 not called a drift; no claim that the suite verifies the guard or AND; every RAN claim I could re-observe was true; the unset-key case is left as unspecified, no requirement invented; no wrong locator found.)

**SHOULD FIX**
- **S1 — say that fixing D06 cannot leave `T:41–50` as it is.** Where: "The tests", after "encoding the behavior contrary to D06". Add, as fact, not decision: "If the documented guard were built, this test (no key, expects 204) would fail; changing it is a change to an existing assertion (RULES §2 rule 14), so the specification must name it." The draft says the test encodes the contrary behaviour but never states the consequence a later stage must handle (key §3 consequence; question 14). Exact fix: the one sentence above.
- **S2 — report the empty-tag cases in B10 and B06.** Where: B10 ("empty query unfiltered") and B06. Add: "`POST /notes` accepts `tags:[""]` (201, stored `[""]`); `GET /notes?tags=,` and `?tags=a,` put an empty string in the wanted list and match notes carrying `""` (ran: `?tags=,` → the note with `[""]`; `?tags=a,` → that note plus the `a` note). Notes with no tags never match any filter. Documents silent." The key's U6/U8/Q6 rated these SHOULD; DRIFT has only the empty-query half.

**NOTE** (no fix needed to proceed; apply if the draft is reopened)
- **N1** — D03 and D07 carry AGREE on "(built)" headings. Fix, if wanted: write "AGREE (routes) / BUILT DIFFERENTLY (guard, see D06)" and "AGREE (tags) / BUILT DIFFERENTLY (match, see D08)" so a reader scanning verdicts does not see two AGREE lines over the two drifts.
- **N2** — M08 says the README claim conflicts with `D:8` "if implemented". The conflict already exists between the two documents as written (`D:8` requires a shared secret now, `R:11` says there are none); the code merely hasn't caught up. Fix: in M08 replace "if implemented" with "as written, two documents disagree; docs/ is the stated authority (R:3); who edits README is not decided here".
- **N3** — C03/C04 AGREE "as description of this named drift". Add one sentence to the C-block: "The message counts one drift per feature and is silent on the README/product conflict (M08/D06), on the test that encodes drift 1 (T:41–50), and on every B row; it is accurate about the two drifts it names." (key §1 note, Q19.)
- **N4** — D06's unspecified list: add "empty-string `WORKSPACE_KEY`, header-name case, repeated/blank header" to the sentence "Server behavior when key configuration is absent, comparison method, …".
- **N5** — B10/B06: add "`?tags[x]=1` matches nothing (ran: `[]`)", "duplicates inside the wanted list are not discussed by any document", and under D05 "documents do not say whether newest means insertion order or time; notes carry no timestamp".
- **N6** — Out of the declared slice (README, product.md, commit message): `.github/workflows/ci.yml` (`pull_request` only, Node 22, bare `npm ci` with scripts on, no `engines` in `package.json`), `package.json`, `T:9` unawaited `server.close()`, `PORT` with non-digits (unrunnable under §5.2). If the supervisor wants them in S1, they are NOTE-grade; they are protected files (RULES §4) and matter for the tickets. Also add `PORT` non-digit to the final "not checked" list.
- **N7** — The first section of DRIFT.md, "What this run is for", still reads "_To be written by the supervisor._". Not for the auditors; flag so it is filled before the draft is blessed.

## 8. What I checked and did not

**Checked:** DRIFT.md against all 20 statements, 24 undocumented items, the tests section and 20 questions of my key; I re-observed about 75 behaviours on a real server in the namespace and reran the suite; I read RULES.md §5 and obeyed it (clean environment, namespace for tests and server, install outside it, scripts off, `PORT` digits only, no `.npmrc`, nothing committed except this file).
**Did not check:** the Astra and Opus audits and their commits (outside my brief — their individual probe claims are seen only through DRIFT.md, except where I reproduced them); a correct `WORKSPACE_KEY`, default port 3000, `PORT=abc`, concurrency, restart behaviour (I did not restart a server; DRIFT's M06 rests on `O:R1`), CI and the lock file's content beyond "68 packages installed"; the DRIFT coverage tables (line-by-line mapping) beyond spot-checking that every README/product/commit line is listed.
