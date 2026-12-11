# S8 check (s8check): section 15 against my answer key

**Key:** `tsf/checks/S8/s8check/key.md` (commit `ed1bf85`, written before I saw the draft).
**Draft:** records `01d29e8747ae74db10c5a42096c70e9b889de107`, `tsf/spec/SPEC.md` §15 (lines 783–884) and `tsf/checks/S8/astra/draft-note.md`. Read through the records worktree (read only; I wrote nothing there).
**Also read:** D-19 to D-22, §13 (twice: at `01d29e8` and at the later records head `d58d609`, where §13 had its S7 fix round; **§15 is byte-identical at both commits** [ran: `diff` of the two §15 texts]), `tsf/checks/S7/opus/experiment.md`, and the §6 diff between my key's base `c65afa7` and `01d29e8`: only the §6 preamble changed (the `makeApp(options)` wording); no criterion changed. I did not open Opus's key (`tsf/checks/S8/opus/key.md`).

**Ran / reasoned.** **[ran]** = I ran it in the RULES §5.2 clean environment inside `unshare -n` (loopback only), in a throwaway folder in my scratchpad, outside the repo, never committed; node v22.24.0, builtins only, no install, no repo code. **[reasoned]** = read from the files. I ran no repo test and no `gh`.

## 0. Verdict

**Draft: FAIL for freezing as it stands; 2 MUST FIX, 12 SHOULD FIX, 13 NOTE (notes 10 and 11 only point to SHOULD fixes).** The map is sound. All 96 non-Later criteria of §6 are mapped, each with its own evidence **[ran]**, and in several places the draft is better than my key. What is missing is evidence that the suite *detects* the three changes (a green run is the only test evidence) and a few precisions that decide whether specific tests are vacuous. Nothing needs a new decision. Every fix is an edit inside §15.

---

## 1. Facts I ran for this check

All in my scratchpad (`…/scratchpad/y/`), clean environment, `unshare -n`.

| # | What | Result |
|---|---|---|
| C1 | **Mapping.** A script read every `**R-n.m**` criterion in §6 up to §6.6 and every id in the first column of §15.2 | 96 criteria in §6 (non-Later), 96 mapped, **unmapped: none; mapped but not in §6: none; Later ids in the table: none** |
| C2 | **Mutants of the AND filter** against the criteria's own fixtures (R-15.1/.2/.3, R-17.1, R-18.1, R-19.1, R-20.1/.2) plus one extra case, stored tags `["a","a"]` queried `?tags=a,b`, expected `[2]` (note 2 is `["a","b"]`) | `every(w => tags.includes(w))`: fails nothing (correct). Count against `wanted.length` (`tags.filter(t => wanted.includes(t)).length === wanted.length`): fails **R-20.2** only (and the extra case). **Count against the deduplicated wanted set** (`… === new Set(wanted).size`): **passes every criterion in §6**, and fails only the extra case (got `[2,1]`) |
| C3 | `node --test` over a file with one `{skip:true}` test, one `test.todo` that throws, one passing test | summary `tests 3, pass 1, fail 0, cancelled 0, skipped 1, todo 1`; **exit code 0** |
| C4 | `fetch` to a raw listener on `/share/%E0%A4%A` | request line sent is `GET /share/%E0%A4%A HTTP/1.1`: `fetch` does not re-encode or fix the bad escape, so R-37 can be tested with `fetch` |

Also **ran** in step 1 (key): fetch joins duplicate headers; `http.request` arrays send two lines; fetch sends `é` as latin1 `E9`; trimming of the header value; named-import `randomBytes` not mocked; a test file named `*server.js` satisfies the entry guard; `listen("0")`; base64url alias. The draft's treatment of each is checked in §2.

---

## 2. PASS/FAIL per key item

PASS = the draft contains it (or something equivalent) at the place cited. **DRAFT BETTER** = my key was wrong or less exact and the draft is right (the source is cited). PARTIAL = present but a precision my key asks for is missing (the defect id says which). FAIL = absent.

### 2.1 Shape (key §0) and the three seams (key §1)

| Key item | Verdict | Place / source |
|---|---|---|
| Per-requirement map covering every Must and Should; Later not mapped | **PASS** | §15.2 (96/96, C1); first paragraph: "Later R-56–R-67 … not built or accepted" |
| Outside services: none to fake; no invented mock | **PASS** | §15.4 first paragraph; §15.1 "no live data, accounts or external service" |
| Say for each result whether it runs or is only reviewed/done by a person | **PASS** | §15.2 uses I, N, P, C, F, V; the "Review-only criteria" paragraph; first paragraph "not evidence that any test has run" |
| Seam 1: where the key is read (key said: when `makeApp()` is called, env set and restored, `delete process.env…` for unset) | **DRAFT BETTER** | D-20: `makeApp(options)`, never reads the environment. §15.1 I: key by option, "never inherited from ambient `WORKSPACE_KEY`", unset = no option. My env-restore trap does not arise for in-process tests. The child-process trap (inherited key) is kept: §15.1 P "explicit clean environment, not by inheriting it" **PASS** |
| Seam 2: controlled random source (my key: a mock, and the named-import trap) | **DRAFT BETTER** | D-20 gives an option, so no mock and no import-form trap; §15.1 C; §13.5 |
| Seam 3: forced throw (key: store seam; never patch `Map.prototype`) | **PASS** | §15.1 C "link-store fake that throws at the named operation (D-20). Never use a public fault endpoint" |

### 2.2 Per requirement (key §2)

| Req | Key expected | Verdict | Note |
|---|---|---|---|
| R-1, R-3, R-4 (4.1 wrong length gives 401 not 500; 4.2 case; 4.3 empty) | A | **PASS** | "respectively wrong length, wrong case and blank header" |
| R-2 | A + diff | **PASS** | "I + V: … inspect that it supplies the key and checks 204 and absence" |
| R-5 | raw lines, not fetch | **PASS** | N; "Do not rely on a client that coalesces duplicate header fields". Raw sockets that stay open leave the file hanging: absent (NOTE-1) |
| R-6 | review only, no timing claim | **PASS** | "V — review only … not a timing benchmark" |
| R-7, R-8 | no header for unset; empty header for empty key | **PASS** | "omitted option and empty key, with specified headers" |
| R-68, R-69 | C + raw UTF-8 bytes | **PASS** | "P + N … exact raw header variant". The D-16 character table beyond the two examples: absent (SHOULD-4) |
| R-9, R-10 | child with a clean environment; exactly one stderr line | **PASS / PARTIAL** | P. The child must be read to its end for "exactly one line": absent (NOTE-2) |
| R-11, R-12, R-13, R-14 | A | **PASS** | R-14 asserts body and challenge for both cases |
| R-15 to R-20 | A, ids and order; criterion gap for duplicate stored tags | **PARTIAL** | Every criterion mapped; the extra case that C2 shows can survive is not mentioned (SHOULD-5) |
| R-21, R-22 | A; unset key via no option | **PASS** | |
| R-23 | review for 23.1; 23.2 is not proof | **PARTIAL** | 23.1 and the "sampling is not proof" sentence: **PASS**. Which source 23.2 uses is not said (SHOULD-6) |
| R-24, R-25, R-26, R-27 | A | **PASS** | |
| R-28 | controlled source; also "revoked token not remembered" is only review or an extra test | **PARTIAL** | The draft's "do not assert absolute non-reuse" is right for the criterion. But TRACE's R-28 row says "(revoked token not remembered)", and nothing is mapped to it (SHOULD-3) |
| R-29, R-30 | A | **PASS** | |
| R-31 | controlled source, three draws; review only if no injection | **PASS / PARTIAL** | R-31.1 mapped. "Draw a live token then a distinct token" is vaguer than the collision sequence (NOTE-3). R-31.2's status contradicts §11 and §13.5 (SHOULD-7) |
| R-32 | two instances; per-instance map | **PASS** | "F"; §13.2 "All state is per instance" |
| R-33, R-34 | A | **PASS** | |
| R-35 | alias must be proved to decode to the same bytes | **PARTIAL** | "I + C: noncanonical decoding alias, changed token case, `/SHARE/T`" with the exact expected 404/404/200 **PASS**. The precondition assertion: absent (SHOULD-8) |
| R-36.1 to 36.4 | A, exact header values, HEAD empty, `Allow: GET,HEAD` | **PASS** | |
| R-36.5 | review plus tests of `/SHARE/T` | **DRAFT BETTER** | D-13 now settles the prefix `/share/`, any case. Draft: tests `/share/T` and `/SHARE/T` have all three, bare `/share` and `/SHARE` none (my key left bare `/share` unspecified). Negative paths beyond the bare one: absent (NOTE-4). The clause "§13's prefix mount is being corrected" is stale (SHOULD-9) |
| R-37 | A/N; no stack; headers on `/share/` | **PASS** | Plus D-22 (`PUT /notes/%E0%A4%A/share`), which my key did not know. C4: `fetch` suffices; N is not needed, harmless |
| R-38 | forced throws; 38.4 old route still 500 | **PASS** | |
| R-39 | review of the six routes; PUT `/share/T`, `/share/`, `/share/T/x` | **PASS** | What `GET /share/` (with the slash) carries is not said (NOTE-5) |
| R-40 to R-47 | A / F | **PASS** | |
| R-48, R-49, R-50 | status only (D-15); stderr stacks are by design | **PASS / PARTIAL** | Status only: **PASS**. "Stack traces on stderr are expected": absent (NOTE-6) |
| R-51 | exact 102,401 bytes; control at 102,400 | **PARTIAL** | "102,401-byte JSON => 413 and no note": byte-exactness and the control: absent (NOTE-7) |
| R-52, R-53 | A; diff for "unmodified" | **PASS** | R-53's mechanism (diff against the baseline) is named only as "inspect" (NOTE-8) |
| R-54, R-55 | diff/grep, exact string, only listed lines | **PASS** | "V — review/diff only … exact README wording"; `sed -n 11p` form not given (NOTE-8) |

### 2.3 How the tests run (key §3)

| Key item | Verdict | Place |
|---|---|---|
| Only the vetted commands; `node --test` from the top with no arguments; install outside the namespace | **PASS** | §15.1 last bullet |
| No test-named file under `tsf/`; the executed file list is compared with the intended list | **PARTIAL** | §15.1: "No test-named files under `tsf/`". The list comparison and the `*server.js` rule: absent from §15 (in §13.5 only) (MUST-1 includes the list) |
| `*server.js` trap | **PASS by reference** | §13.5 states it. §15 does not repeat it (NOTE-9) |
| Child tests: chosen port, race named, one at a time, clean child environment | **PARTIAL** | §15.1 P: race named, serialised, clean environment **PASS**. "supervisor-assigned digits-only free `PORT`" contradicts §13.5, where the test picks the port (SHOULD-2) |
| In-process isolation / order independence | **DRAFT BETTER** | per-instance state (D-20) removes the shared-env hazard; no run-twice needed beyond NOTE-9 |
| **Red on the baseline, green on the baseline** | **FAIL** | absent. See MUST-2 |
| **0 skipped, 0 todo, 0 cancelled; count equals the listed tests** | **FAIL** | §15.5 item 1 says "exits 0, with all required tests passing and no weakened/removed tests". C3: `node --test` exits 0 with a skipped test and with a failing `todo`. See MUST-1 |

### 2.4 Demonstration (key §4)

| Key item | Verdict | Place |
|---|---|---|
| Shortest path, HTTP client, one `unshare -n sh -c`, clean env, throwaway key never printed, fresh process per section | **PASS** | §15.3 first paragraph and "redacted responses" |
| Create, list, AND filter, 401 then 204, share 201, same url 200, headers, revoke, 404, restart empties | **PASS** | §15.3 steps 1–5 |
| The 401 body and challenge are checked | **PARTIAL** | step 2 says "observe 401"; the body and `WWW-Authenticate` are not named (SHOULD-10 b) |
| Start with no key: stderr warning, delete 401, notes still work | **FAIL** | not in steps 1–5. The D-1 fail-closed behaviour and the startup line are demonstrated nowhere in §15.3 (SHOULD-10) |
| Which client; it is vetted; says what it cannot show | **PARTIAL** | cannot-show paragraph **PASS**; the client is "a local HTTP client" not named, and curl/node are not in RULES §5.1 (SHOULD-10) |
| Real process restart (key used a proxy) | **DRAFT BETTER** | step 5 stops and restarts the real process; the criteria use a fresh instance |
| Whether done requires the demo to have run | **FAIL** | §15.5 item 1: "The demonstration is run under §15.3 only after vetting; report its result separately from the suite". It does not say it is required (SHOULD-10) |

### 2.5 Unverified (key §5)

| Key item | Verdict |
|---|---|
| Boundary, HTTPS, who closes them | **PASS**, thin: one row groups boundary, reachability, HTTPS, process manager. "Headers survive the boundary; HEAD/OPTIONS forwarded" and "`GET /notes` fails from outside while `GET /share/<token>` works" are not named (SHOULD-13) |
| CI never run; not the same command | **PASS** (the "same command" point is missing: CI uses bare `npm ci`; SHOULD-13) |
| Timing safety, entropy: review only | **PASS** (15.2 R-6.1, R-23.1) |
| Effect of the directives on caches, crawlers, previews | **FAIL**, minor (SHOULD-13) |
| Production error output (no `NODE_ENV`) | **FAIL**, minor (NOTE-6) |
| Real key, rollout, legal, licence, speed | **PASS** (§15.4 rows) |
| Advisories | **DRAFT ADDS**: §15.4 row and §15.5 item 4 add a dated advisory re-check over 68 packages through the GitHub Advisory Database REST endpoint (the sentence is in §11). That is a network command outside RULES §5.1's table (NOTE-12) |
| The result is conditional on A-2, A-3, A-5 | **PASS** (first paragraph) |

### 2.6 Definition of done (key §6)

| Key item | Verdict | Place |
|---|---|---|
| 1 Every Must/Should has its own evidence; TRACE filled | **PASS** | §15.5 item 2 |
| 2 Suite: 0 failed / 0 skipped / 0 todo; counts and file list | **FAIL** | MUST-1 |
| 3 Red/green on the baseline | **FAIL** | MUST-2 |
| 4 Review checklist signed by someone who did not write the code | **PARTIAL** | §15 intro: "a named person … records a finding"; independence of the reviewer is not stated (SHOULD-11) |
| 5 Documents (R-54/R-55), only listed lines | **PASS** | §15.5 item 3 |
| 6 Protected files and product-file diff | **PARTIAL** | item 3 "Protected files are unchanged unless …"; no command, no list of files allowed to change (SHOULD-12) |
| 7 No Later behaviour built | **PASS** | item 2 last sentence |
| 8 No secret in the change | **PASS** | item 4 second sentence (mixed with the advisory check; NOTE-12) |
| 9 Demonstration run recorded | **PARTIAL** | SHOULD-10 |
| 10 New reader's blessing; only the user merges | **PARTIAL** | item 5 "does not push, merge the default branch…" **PASS**; the blessing: absent (SHOULD-11) |
| 11 Unverified list handed to the user | **PASS** | item 5 |
| 12 Ran vs reasoned per result | **PASS** | intro; "no unverified item is reported as passed" |

### 2.7 The 22 traps (key §8)

Covered by §15 itself: 1, 2 (N rows), 3 (superseded), 4, 5 (superseded), 6, 7, 9 (R-36.5 tests `/SHARE/T`), 11, 15, 17 (partly), 18, 19, 20. Covered by §13.5 only: 10, 14 partly. **Not covered:** 8 (SHOULD-8), 12 (NOTE-2), 13 (NOTE-6), 14 hang (NOTE-1), 16 (MUST-1/2), 21 (SHOULD-5), 22 (the draft never tells anyone to run bare `npm ci`: **PASS**).

---

## 3. Defects

### MUST FIX

**MUST-1. "All tests pass" is the only evidence of the suite, and it can pass with skipped or non-failing tests.**
*Place:* §15.5 item 1 (and §15.1's last bullet).
*Problem:* item 1 requires `node --test` to exit 0 "with all required tests passing and no weakened/removed tests". **[ran, C3]** `node --test` exits **0** with a `{skip:true}` test and with a `test.todo` that throws; the summary shows `skipped 1`, `todo 1`. So a suite in which the key, AND or share tests are skipped or marked todo meets item 1. "No weakened/removed" does not name skip or todo. Nothing requires that the tests that ran are the ones §15.2 lists. §13.5 says each test name carries its criterion id, but §15 never uses that.
*Exact fix:* replace the first sentence of §15.5 item 1 by: "…runs the vetted `node --test` … and exits **0**, and its summary reads `fail 0`, `cancelled 0`, `skipped 0`, `todo 0`. The recorded list of test names contains every criterion id of §15.2 that this plan assigns to I, N, P, C or F (96 less the V-only ids), each as its own passing test; a person who did not write the tests checks the list against §15.2 and records any id with no test. The list of files executed equals `test/*.test.js` (no file under `tsf/`, none named `*server.js`)."

**MUST-2. Nothing shows that the tests would fail on today's code.**
*Place:* §15.5 (add to item 1 or a new item); §15.1.
*Problem:* SPEC §1 says the cycle "works when each of the three changes can be shown by a test that fails on today's code, and everything else behaves as before". §15 does not require that evidence, and the freeze tests (R-40 to R-53) are likewise not shown to describe today's behaviour. Reviews (V) and the demonstration do not replace it. **[ran, C2]** shows the need: a plausible AND mutant passes every criterion in §6 (see SHOULD-5); only a baseline run and a review of the tests can expose a test that is too weak. A weak or empty test is still green.
*Exact fix:* add: "**Baseline run.** The tester copies the candidate's new `test/` files into a checkout of the baseline product (`6483897`, `src/server.js` unmodified), vetted as a candidate command by the supervisor, and runs `node --test` in the namespace. The result is recorded per test name. Expected, **reasoned here, to be confirmed by the run**: the tests of R-3, R-4, R-5, R-7, R-8, R-11, R-14, R-15.1, R-15.3, R-17, R-18, R-19, R-20.1, R-68, R-69 and every share test (R-21 to R-39 except those that pass on a 404) **fail**; the freeze tests (R-12, R-13, R-16, R-40 to R-53 except R-2) **pass**. Any other result is explained in the record. A freeze test that fails on the baseline does not describe today's behaviour; a change test that passes on the baseline is not evidence of the change." (Tests call `makeApp(options)`; the baseline ignores the options, so say so in the record.)

### SHOULD FIX

**SHOULD-1.** *(Merged into MUST-1: the executed-file list.)* No separate edit.

**SHOULD-2 (§15.1 P vs §13.5, the port).** *Place:* §15.1 "P" says the child runs "with a supervisor-assigned digits-only free `PORT`". §13.5 says the test picks a free port by binding 0 and closing it, one startup test at a time, with one retry on `EADDRINUSE`. A repository test cannot receive the supervisor's port (RULES §5.2 lists `PORT` only for the server). *Fix:* "…with a free digits-only `PORT` chosen by the test (bind port 0, close, pass the number; best effort, startup tests one at a time, one retry on `EADDRINUSE` as §13.5 says). The supervisor-assigned `PORT` is for §15.3's demonstration only."

**SHOULD-3 (R-28: "revoked token not remembered" has no evidence).** *Place:* §15.2 R-28.1 row. TRACE's R-28 row says "revoked token not remembered"; D-5 says the store holds live tokens only. The mapped test (a different new token) passes for a store that keeps a revoked set and always redraws. *Fix:* add to the R-28.1 row, either (a) "**plus** a test: the controlled source returns the revoked token's bytes again; `POST` gives 201 with the same url and `GET` answers 200 (pins D-5: removed, not remembered; labelled as the D-5 choice, not as a guarantee)", or (b) "V: the store has no revoked set (D-5, D-19)" in the review checklist. Say which.

**SHOULD-4 (D-16 has two examples; the rule has a set).** *Place:* §15.2 R-68.1, R-69.1 and R-6.1. D-16's set is: leading or trailing whitespace, any character outside printable ASCII, spaces allowed only between characters. The criteria test `" k"` and `café`. A predicate that handles only these passes. With D-20 the predicate runs inside `makeApp`, so it is cheap to test in process. *Fix:* add a row "D-16 boundaries (beyond R-68.1/R-69.1) — **I**: `makeApp({key})` with `k ` (trailing space), `\tk`, `k\n`, `k\x7f`, `é`, and spaces only; each answers 401 to a delete with the same string; and usable keys `k`, `a b`, `!`, `~`, `k, k` (R-5.3) answer 204. Beyond the criteria; names the D-16 set." and add "the predicate" to R-6.1's review (V).

**SHOULD-5 (R-15 to R-20: an AND mutant survives all criteria).** *Place:* §15.2 rows R-15.x, R-20.x. **[ran, C2]** an implementation that counts the stored tags found in the *deduplicated* wanted set against that set's size passes **every** criterion R-15.1 to R-20.2, yet matches a note stored as `["a","a"]` for `?tags=a,b`, which R-15 forbids (R-44.1 shows duplicates are stored). *Fix:* add to the R-15 row: "plus one test beyond the criteria: notes `["a","a"]` and `["a","b"]`, `?tags=a,b` returns only the second (a note carrying only `a` twice does not carry `b`); marked as an addition, with the criterion gap recorded in TRACE."

**SHOULD-6 (R-23.2 must use the production source).** *Place:* §15.2 R-23.2. With D-20 injection, a 100-note test with a fake source proves only the fake. *Fix:* "R-23.2: with **no** random-source option (the production default `crypto.randomBytes`); and, with a recording source, one test that the source is called with `32`". The first half is the criterion; the second half is cheap evidence for R-23.1's "32 bytes" that is not a proof of entropy.

**SHOULD-7 (R-31.2 is a review in §11 and §13.5, "conditional" in §15).** *Place:* §15.2 R-31.2 row and the "Review-only" paragraph; §11 "Reliability" row (R-6.1, R-23.1, R-31.2, R-36.5, R-39.1 "checked by review") and §13.5 "Code-review criteria (R-6.1, R-23.1, R-31.2, R-39.1)". R-31.2 says "If the random source cannot be injected"; D-20 injects it. The three places disagree on whether R-31.2 is reviewed. *Fix, one of:* (a) §15: "R-31.2 — not applicable: the source is injectable (D-20); R-31.1 is the evidence; TRACE records 'not applicable, D-20'", and ask the supervisor to align §11 and §13.5; or (b) make it an unconditional review in §15 as §11 and §13.5 say ("V: a drawn token that is live is discarded and drawn again before it is stored"). I prefer (b): it is one reviewer line and it removes the contradiction.

**SHOULD-8 (R-35.1 would be vacuous without a precondition).** *Place:* §15.2 R-35.1 row. A test that builds a "variant" string which does not decode to the same bytes still sees 404 and passes. *Fix:* "R-35.1: the test first asserts `Buffer.from(T′,'base64url').equals(Buffer.from(T,'base64url'))` and `T′ !== T`. Construction **[ran]**: change the 43rd character to a neighbour in the alphabet (it carries 4 data bits and 2 ignored bits)." Use a controlled source for a deterministic `T` (R-35.2 then needs no "contains a letter" assumption).

**SHOULD-9 (stale sentence in R-36.5).** *Place:* §15.2 R-36.5 row, last sentence: "§13's prefix mount is being corrected; do not accept bare-path headers as compliant." §13.2 at records `d58d609` already uses the predicate `/share/` with the slash, matching without regard to case, and §13.5 lists the bare-path tests. A frozen §15 would carry a sentence about a correction in progress. *Fix:* delete the sentence; keep "bare `/share` and `/SHARE` carry none of the three (D-13)".

**SHOULD-10 (demonstration).** *Place:* §15.3 and §15.5 item 1. Four edits: (a) add step 6: "Start a second fresh process **with no key**: standard error holds the exact D-1 line, standard output the listen line; `DELETE` with any header answers 401 with body `{"error":"unauthorized"}` and `WWW-Authenticate: Workspace-Key realm="notely"`; `POST` and `GET /notes` still work" (D-1, the headline of change 1; the key's step 10); (b) in step 2 add the body and challenge of the 401; (c) name the client and say it must be vetted: "`curl` (`/usr/bin/curl`, present on the machine, not named in RULES §5.1) or `node` with `fetch`; whichever is used is vetted by the supervisor first"; (d) in §15.5 item 1 say whether done requires the run: "The demonstration has been run on the exact candidate under §15.3 and its steps recorded pass/fail; done is not claimed before then."

**SHOULD-11 (review independence).** *Place:* §15 intro ("a named person inspects the exact candidate") and §15.5. RULES rule 18: nothing is frozen on its author's word. *Fix:* "the reviewer did not write the code or the tests under review; the record names the reviewer, the date, the commit, and quotes file and line for each finding." Add to §15.5: "A reader who took no part reads the candidate and this plan's results whole before it is handed to the user."

**SHOULD-12 (protected files and what may change).** *Place:* §15.5 item 3. *Fix:* "Run, on the exact candidate, RULES §3's 'what a range touched' (`git log --name-only --format= 6483897..<cand> -- .`) and record the list: only `src/server.js`, `test/*.test.js`, and — by the D-11 ticket — `README.md` and `docs/product.md`. `git diff --exit-code 6483897 <cand> -- package.json package-lock.json .github/workflows/ci.yml .gitignore` exits 0 (no new dependency, rule 17; OUT-8)."

**SHOULD-13 (the unverified table).** *Place:* §15.4. Split the first row so that the user's checks are concrete (key §5 H steps): "from outside the boundary, `GET /notes` and `POST /notes/<id>/share` are refused and `GET /share/<token>` returns the note"; "the three D-13 headers reach the outside client unchanged through the boundary, and `HEAD`/`OPTIONS` are or are not forwarded (§7.2)"; "HTTPS is on". Add two rows: "Effect of `no-store`, `no-referrer`, `noindex` on real caches, browsers, crawlers and link-preview bots: not observed; the tests see only the headers sent"; "CI runs bare `npm ci` (install scripts on, audit on), a different command from the vetted install; 'CI green' would not be the same evidence as this suite".

### NOTE

1. **§15.1 N.** Raw sockets must be destroyed in cleanup; `withServer` does not await `server.close()` (`test/notes.test.js:5–10`), so a socket left open hangs the file and `node --test` has no default timeout. Add a clause.
2. **§15.1 P, R-10.1.** "Exactly one line" needs the child read to its end (signal, then wait for `close`), not a timer.
3. **R-31.1 row.** Say the sequence: the source returns the live token's bytes again for the second note, then other bytes; the test asserts the source was called more than once for that note.
4. **R-36.5 negative tests.** Add `/sharex` and one old route (`GET /notes`) and `POST /notes/1/share` carry none of the three (D-14: sent only on `/share/` responses). x9 shows `/sharex` as the live prefix-leak case.
5. **R-39.3.** `GET /share/` (with the slash) is "under `/share/`" by D-13's predicate: say that it carries the three headers, or that it is not asserted.
6. **R-48/R-49/R-38.4.** Add: "Express writes stacks to the server's standard error for these; they are expected in the suite's output and are not a leak finding (D-15; `NODE_ENV` unset)". Add to §15.4 that production output (`NODE_ENV=production`) is not run (OUT-5).
7. **R-51.1.** Say the body is built to exactly 102,401 bytes and checked with `Buffer.byteLength`, and add the control at 102,400 bytes (RESEARCH O-B10).
8. **R-53.1, R-54.1, R-55.1.** Name the commands: `git diff 6483897 <cand> -- test/notes.test.js` shows no hunk inside the two tests; `sed -n 11p README.md` equals the D-11 sentence; `grep -n '^## F3. Public share links (built)' docs/product.md`.
9. **§15.1.** Repeat the §13.5 rule "no test file named `*server.js`" (**[ran]** in key step 1: a file `test/my-server.js` satisfies the entry guard) and run the suite twice with equal counts.
10. **§15.3 step 2.** (Covered by SHOULD-10 b.)
11. **§15.4** (covered by SHOULD-13.)
12. **§15.4 and §15.5 item 4, the advisory re-check.** It needs an HTTPS call to `api.github.com` that RULES §5.1 does not list, so it is "not vetted: stop and ask the supervisor" (§15.5 item 4 and §11 already say to record it unverified if not authorized). Keep that, but split it from the secret search in item 4, and add one sentence: "Done does not depend on it; if not authorized it is listed as unverified." Otherwise a reader may think the cycle cannot be done without a network step the rules do not allow.
13. **§15.1 I, last sentence.** "For tests with no key requirement, pass an explicit fake or explicitly omit the option for the unset case, as the criterion requires" reads as contradictory. §6's preamble now says what unset means; cut the sentence.

---

## 4. Where the draft was right and my key wrong (for the record)

- **The key and random source arrive by option, not environment** (D-20). My key's seam 1 and the named-import mock trap are void; the child-process inheritance trap stays.
- **R-36.5** has a settled answer (bare `/share` and `/SHARE`: none of the three), which the draft turns into tests. My key called it unspecified.
- **D-22** (`PUT /notes/%E0%A4%A/share`): new since my key, correctly mapped.
- **The demonstration restarts the real process**; my key only had the fresh-instance proxy for R-32.
- **`fetch` suffices for R-37**: C4. The draft's "I/N" is right; my key said to use N "if in doubt".

## 5. Not verified

I ran nothing against the product (it does not exist yet) and installed nothing. The expected baseline outcomes in MUST-2 are **reasoned** from `src/server.js` at the baseline and must be confirmed by the run it asks for. I did not re-fetch any external source. The S7 experiment is read, not rerun. I did not read Opus's S8 key.
