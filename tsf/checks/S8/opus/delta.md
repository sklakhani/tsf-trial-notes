# S8 delta check, round 1: Opus

**What I read, read-only in the records worktree:**
- `tsf/checks/S8/supervisor-ruling-1.md` (13 items);
- `tsf/checks/S8/astra/draft-note.md` ("Fix round 1");
- `git diff 01d29e8 4624394 -- tsf/spec/SPEC.md`. I extracted §15 at both commits and diffed them line by line.

**Scope.** §15 only. The other changes in that range are §3 (the supervisor's S9 Baseline) and §13 (my S7 fix round, and the supervisor's port edit, which s7check verified). They are not judged here.

At `4624394`, §15 starts at line 854. Rows are cited by name below.

---

## 1. Ruling items

| # | Ruling item | Verdict | Evidence in the new §15 |
|---|---|---|---|
| 1 | What "pass" means | **PASS** | 15.5 (1): "exits **0** with summary `fail 0`, `cancelled 0`, `skipped 0`, `todo 0`; executed files are exactly `test/*.test.js`. Recorded test names contain every criterion ID mapped to a test in §15.2; an agent who did not write the tests checks and records the list against the map." |
| 2 | The tests fail on today's code | **PASS** | 15.5 (2) "**Baseline run:**": the candidate's new tests run against baseline `6483897`, with each test's pass or fail recorded. "The expectation, reasoned and to be confirmed by that run, is that tests detecting the three changes fail and freeze tests pass; investigate and explain each difference". It adds "Baseline ignores `makeApp` options", which is right: the baseline `makeApp()` takes no argument (`src/server.js:3`). |
| 3 | The §11 checks mapped | **PASS** | A new "Additional checks" table: "R-27 simultaneous create" (201 and 200, one url; "One pair does not prove every schedule"); "Share body limit" (over 102,400 bytes on `/notes/1/share`, the normal answer, not 413; `POST /notes` as the control); "§11 output and external effects" (P + V: the key never output, no request log, nothing on disk or sent outside; "Review records the limits of output observation"). "x10's throwaway observations support the approach; they are not candidate evidence." The ruling's last two checks are merged into one row, which is acceptable. |
| 4 | Independence | **PASS** | 15.1 V: "Reviews and checks are performed by agents other than the code author (RULES rule 18)." |
| 5 | Port | **PASS** (N-1) | 15.1 P: "Use assigned fixed ports below the ephemeral range, one startup test at a time in the run's own namespace; a failed bind or early exit fails the test with captured output (§13.5)." This matches §13.5 as ruled. |
| 6 | Extra tests | **PASS** (N-2) | Additional checks: "AND duplicate stored tags" (`["a","a"]` against `?tags=a,b`) and "D-16 key boundaries" (`makeApp({key})`, inner space usable; surrounding space, out-of-range characters and empty unusable; plus review). R-35.1: "first assert it decodes to the same bytes". R-23.2: "a recording random source … asks for 32 bytes". R-28.1: "**V:** review that the link store retains no revoked record (D-5)". |
| 7 | R-31.2 is a plain review | **PASS** | "R-31.2 \| **V — review only:** … R-31.1 is separately tested with injection." The review list says "R-31.2 is review only". |
| 8 | R-36.5 wording | **PASS** | "is being corrected" is gone (`grep -c` returns 0) |
| 9 | Demonstration | **PASS** (N-1) | Step 0: a keyless start, the D-1 stderr line, and a 401 with its body and challenge. Step 2 also shows the body and challenge. The client is "a small Node client script using `fetch`", "written in a temporary folder outside the repo, vetted before use, and run in the same `sh -c`; it is not a repo command". It is filed "under `tsf/build/` at B5". 15.5 (1): "Done requires the demonstration to run". |
| 10 | Protected files and documents | **PASS** | 15.5 (4): "Run `git diff --exit-code <baseline> <candidate> -- .github package.json package-lock.json .gitignore`; it must exit 0 unless a ticket names the changed file", and "record the document diff against D-11's exact wording". |
| 11 | The unverified table | **PASS** | The boundary row now reads: "test from outside: GET `/notes` is refused, `/share/<token>` works, all three headers survive the proxy, and HTTPS is on". New rows: "Cache and crawler directives" and "Proxy, TLS and HTTP/2". The CI row: "workflow uses bare `npm ci` on pull requests; … never runs here". |
| 12 | Advisory re-check | **PASS** | 15.4 and 15.5 (5): "The supervisor fetches and records a dated GitHub Advisory Database REST API re-check (not a repo command)" |
| 13 | Notes | **PASS** | N: "Destroy raw sockets during cleanup so test files end". P: "Read output to its end to establish exactly one line". R-31.1's sequence: "A … then A again … then distinct bytes B". R-36.5 adds `/sharex`, GET `/notes` and POST `/notes/1/share` as having none of the headers. "For R-48, R-49 and R-38.4, old-route stack traces on stderr are expected". R-51: "exactly 102,401 … with 102,400 bytes as a control". "No test file named `*server.js`" (15.1). R-53: "diff against the baseline to verify they remain byte-identical". 15.1 I's contradictory last sentence is gone. |

## 2. My S8 items (check `75fc053`)

| Item | Verdict | Where |
|---|---|---|
| S-1 §11 checks mapped | **PASS** | ruling 3 |
| S-2 Independence | **PASS** | ruling 4 |
| N-1 Port (ruled in §13.5) | **PASS** | ruling 5 |
| N-2 R-36.5 wording | **PASS** | ruling 8 |
| N-3 R-53 by diff | **PASS** | ruling 13 |
| N-4 Demo: keyless start and the filing place | **PASS** | ruling 9 |
| N-5 `*server.js` | **PASS** | ruling 13 |
| N-6 Proxy, TLS, HTTP/2 | **PASS** | ruling 11 |

## 3. Did anything else in §15 move?

Every changed line maps to an item:
- 15.1: I (13), N (13), P (5, 13), C/F/V (4), and the last bullet (13);
- 15.2: R-23.2 (6), R-28.1 (6), R-31.1 and R-31.2 (13, 7), R-35 (6), R-36.5 (8, 13), R-50/51/52 (13), R-53 (13);
- the new Additional checks table and its paragraph (3, 6, 13);
- the review list (7);
- 15.3: the demonstration paragraph (9), step 0 (9), step 2 (9);
- 15.4: the boundary, cache, proxy, CI and advisory rows (11, 12);
- 15.5: items 1 to 6 (1, 2, 9, 10, 12; item 6 is the old item 5, renumbered).

**Nothing else moved.** All other 15.2 rows, demonstration steps 1 and 3 to 5, and the other 15.4 rows are byte-identical.

## 4. Defects

**MUST FIX:** none.

**SHOULD FIX:** none.

**NOTE.**

- **N-1. 15.3, the demonstration paragraph: a sentence left from the old port approach.** It still ends: "The assigned port must not be assumed to be free without a bind check; do not claim bind-close-use is race-free." There is no probe-and-close step any more: §13.5 and 15.1 P use an assigned fixed port below the ephemeral range, and a failed bind fails the run. **Fix:** replace that sentence with "Use the assigned port (§13.5); if the server fails to bind, stop the demonstration and record it."
- **N-2. 15.2 Additional checks, "D-16 key boundaries": "a character below 0x21 or above 0x7E … unusable".** A space (0x20) is below 0x21, yet D-16 allows a space between characters, and the same row accepts `a b`. Read literally, the row contradicts itself. **Fix:** "a character outside 0x21–0x7E other than a space between characters (for example a tab or `é`)".
- **N-3. "R-27 simultaneous create".** The ruling said "recorded under R-27", and the row's title implies it. **Fix (optional):** append "recorded in TRACE under R-27".

## 5. Checked / not checked

**Ran:**
- read-only `git -C records`: `cat-file`, `log 01d29e8..4624394`, `show` of the ruling, the draft note and SPEC at both commits, and the entries diff (none);
- `sed`/`diff`/`grep` on the extracted §15;
- a commit with a secret scan.

**Not checked:**
- s8check's check, beyond the ruling;
- whether the supervisor's §13.5 edit (ports) matches 15.1 word for word (s7check verified §13.5).

**Not done:** no write to records, no fixes, no `gh`/push/fetch, no product code, no experiment (none was needed).
