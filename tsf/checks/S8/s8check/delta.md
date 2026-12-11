# S8 delta check, round 1 (s8check)

**Checked:** records `4624394ecc0b6e5b43aade7ef36b5cf9010e971f`, SPEC §15, against `01d29e8` (the text my `check.md` (59f00af) judged), the ruling `tsf/checks/S8/supervisor-ruling-1.md` and `tsf/checks/S8/astra/draft-note.md` ("Fix round 1"). Read only; I wrote nothing in the records worktree. For the port rule I read §13.5 at `4624394`.

**Method [ran]:** I extracted §15 from both commits and compared them line by line, then word by word for every changed line (a throwaway Python `difflib` script in `/tmp/claude-0/`, outside the repo). Result: the **only changed lines in §15** are the ones listed in section 1 below; the §15 intro, the 15.3 walkthrough closing paragraph, the 15.4 intro and every other table row are **identical**. Nothing else moved. I ran one more fact: `nproc` and `os.availableParallelism()` both print `4` on this machine (used in N-1 below). I ran nothing against the product (it does not exist yet) and I did not re-fetch any source.

## 1. Ruling items

| # | Ruling item | Verdict | Where, and what I saw |
|---|---|---|---|
| 1 | What "pass" means | **PASS** | §15.5 item 1: exit 0 with `fail 0`, `cancelled 0`, `skipped 0`, `todo 0`; executed files exactly `test/*.test.js`; recorded test names contain every criterion id mapped to a test; "an agent who did not write the tests checks and records the list against the map". The additional checks of item 3 have no id (see S-3 below) |
| 2 | Tests fail on today's code | **PASS** | §15.5 item 2: candidate's new tests against baseline `6483897` with its `src/server.js` unchanged, in the namespace, per-test pass/fail recorded, expectation "reasoned and to be confirmed by that run", differences examined, "baseline ignores `makeApp` options" |
| 3 | §11 checks mapped | **PASS** | "Additional checks" table: simultaneous POST (201, 200, one url, "named R-27"), share body limit (normal share answer, not 413; `POST /notes` control), §11 output and external effects (P + V). The x10 sentence follows the table. Two precisions missing: N-1, N-2 |
| 4 | Independence | **PASS** | §15.1 C/F/V bullet: "Reviews and checks are performed by agents other than the code author (RULES rule 18)" (replaces the old conditional-review sentence) |
| 5 | Port | **PASS, with a residue (S-1, N-3)** | §15.1 P: "assigned fixed ports below the ephemeral range, one startup test at a time in the run's own namespace; a failed bind or early exit fails the test with captured output (§13.5)". It agrees with §13.5 ("fixed ports … for example 4301–4309 … A failed bind … is a test failure") |
| 6 | Extra tests | **PASS on four, one defective** | duplicate stored tags: PASS. R-35.1 alias: PASS ("first assert it decodes to the same bytes as the issued token"). R-23.2: PASS ("recording random source … 32 bytes … production default reviewed under R-23.1"). R-28: PASS (V: "the link store retains no revoked record"). **D-16 boundaries: row reads wrongly (S-2)** |
| 7 | R-31.2 plain review | **PASS** | row now "V — review only … (§11, §13.5); R-31.1 is separately tested"; the "Review-only" paragraph says "R-31.2 is review only". Agrees with §11 and §13.5 |
| 8 | R-36.5 wording | **PASS** | "is being corrected" removed; replaced by "Also check `/sharex`, GET `/notes`, and POST `/notes/1/share` carry none of the three headers" |
| 9 | Demonstration | **PASS** | step 0 (keyless start: exact D-1 stderr warning, create and list, delete 401 with specified JSON body and `WWW-Authenticate`, note remains); step 2 names the body and challenge; client is "a small Node script using `fetch`", written in a temporary folder outside the repo, vetted, run in the same `sh -c`, "not a repo command"; transcript "under `tsf/build/` at B5"; §15.5 item 1: "Done requires the demonstration to run under §15.3 after vetting" |
| 10 | Protected files, documents | **PASS** | §15.5 item 4: `git diff --exit-code <baseline> <candidate> -- .github package.json package-lock.json .gitignore` "must exit 0 unless a ticket names the changed file"; documents "diff against D-11's exact wording" |
| 11 | Unverified table | **PASS** | boundary row now names all four operator checks (`GET /notes` refused, `/share/<token>` works, three headers survive the proxy, HTTPS on); new rows "Cache and crawler directives" and "Proxy, TLS and HTTP/2"; CI row "uses bare `npm ci`" |
| 12 | Advisory re-check | **PASS, one note (N-9)** | 15.4 row and §15.5 item 5: "The supervisor fetches and records a dated GitHub Advisory Database REST API re-check (not a repo command)", with control, "subject to authorization" |
| 13 | Notes applied | **PASS (all 8)** | raw sockets destroyed (N bullet); child read to its end (P bullet); R-31.1 sequence A, A, B; negative header paths; stderr stacks expected for R-48, R-49, R-38.4 (the paragraph under the additional table); R-51 "exactly 102,401 … 102,400 as a control"; `*server.js` rule (last 15.1 bullet); R-53 "diff … byte-identical"; contradictory sentence cut from the I bullet |

## 2. My MUST and SHOULD items from `check.md`

| Item | Verdict | Note |
|---|---|---|
| MUST-1 (0 skipped/todo; names; file list) | **PASS** | ruling 1; §15.5 item 1 |
| MUST-2 (baseline run) | **PASS** | ruling 2; §15.5 item 2 |
| SHOULD-1 (merged into MUST-1) | **PASS** | |
| SHOULD-2 (port contradiction) | **PASS**, resolved the supervisor's way (fixed ports, not test-chosen). Residual text: S-1, N-3 |
| SHOULD-3 (R-28 not remembered) | **PASS** | review variant (b) |
| SHOULD-4 (D-16 boundaries) | **PARTIAL → S-2** | the row exists; its wording contradicts itself |
| SHOULD-5 (duplicate stored tags) | **PASS** | "a note with `["a","a"]` does not match `?tags=a,b`; a note with both tags does" |
| SHOULD-6 (R-23.2 source) | **PASS** | the recording source's relation to the real source is not said (N-4) |
| SHOULD-7 (R-31.2) | **PASS** | |
| SHOULD-8 (R-35.1 precondition) | **PASS** | |
| SHOULD-9 (stale R-36.5 sentence) | **PASS** | |
| SHOULD-10 (demo a–d) | **PASS** | (a) step 0, (b) step 2, (c) Node `fetch` script, vetted, (d) done requires the run |
| SHOULD-11 (review independence) | **PASS** | §15.1; the "reader who took no part" blessing was not applied (N-6; not in the ruling) |
| SHOULD-12 (protected files; what may change) | **PASS for the diff command; the list of touched files not applied** | the ruling chose the command only. N-7 |
| SHOULD-13 (unverified table) | **PASS** | |
| NOTE 1, 2, 3, 4, 6 (stack noise only), 7, 9 (`*server.js` only), 13 | **applied** | see ruling 13 |
| NOTE 5 (headers on `GET /share/`), NOTE 6 (`NODE_ENV=production` not run), NOTE 8 (`sed -n 11p`, `grep` forms), NOTE 9 (run twice), NOTE 12 (advisory step vs RULES §3) | **not applied** | the ruling did not take them. Kept as N-5, N-8, N-9 below; none blocks |

## 3. New defects

### MUST FIX

None.

### SHOULD FIX

**S-1. Fixed startup ports collide when test files run in parallel.**
*Place:* §15.1 P ("one startup test at a time in the run's own namespace"; "A failed bind … fails the test"); §13.5 (the same).
*Problem:* "one at a time" holds inside one file, because tests in a file run in turn. `node --test` runs test **files** in parallel processes; the default is one fewer than `os.availableParallelism()` (Node's documented default, **not re-fetched today**), and this machine reports `availableParallelism()` of 4 **[ran]**. All files of one run share the same namespace, so two files that each spawn a child on a port from 4301–4309 can take the same one, and the ruling now makes a failed bind a **test failure** (the earlier retry is gone). A leftover child from an earlier failed test holds its port in the same way. The result is a suite that fails at random.
*Exact fix:* append to the P bullet: "All startup tests live in one test file, so that one-at-a-time holds; each child is killed in a `finally` and its `close` awaited before the next test uses a port. If startup tests are ever split across files, each file uses its own disjoint port range."

**S-2. The D-16 boundary row contradicts itself.**
*Place:* §15.2 "Additional checks", row "D-16 key boundaries": "accepts an inner space (`a b`); leading or trailing space, a character below 0x21 or above 0x7E, and empty key are unusable."
*Problem:* a space is 0x20, which is "below 0x21", so read literally the row makes `a b` both usable and unusable. D-16's set is: printable ASCII 0x21–0x7E, with spaces allowed only between two such characters. The wording comes from the ruling (item 6), so the ruling text has the same slip. A test written from this row either skips the tab/control cases or rejects the inner space.
*Exact fix:* replace the sentence with: "accepts `a b`, `!`, `~`, `k, k` and a one-character key `k`; treats as unusable (the same as no key): a key with a space as its first or last character, a key containing any character outside 0x20–0x7E anywhere (for example tab, `\x00`, `\x1f`, `\x7f`, `é`), and the empty key. For each unusable key, delete answers 401 whatever header is sent (send a fixed header such as `k`, so that the client does not have to carry the bad character), and the warning is the entry block's (R-68/R-69)."

**S-3. The additional checks have no id, so §15.5 item 1's name check cannot cover them.**
*Place:* §15.2 "Additional checks" table (the "Check" column) and §15.5 item 1 ("Recorded test names contain every criterion ID mapped to a test in §15.2").
*Problem:* item 1 is the control that keeps a required test from being missing. The five additional checks (duplicate tags, D-16 boundaries, R-27 simultaneous, share body limit, §11 output) are named by a phrase, not an id, so a person checking test names against the map has nothing to match, and a missing one passes unnoticed. Section 13.5 says test names carry the criterion id, which these do not have.
*Exact fix:* give each a stable id in the "Check" column and say names carry it: "X-1 AND duplicate stored tags; X-2 D-16 key boundaries; X-3 R-27 simultaneous create; X-4 share body limit; X-5 §11 output and external effects", and add to §15.5 item 1: "…every criterion ID and every X-n in §15.2".

### NOTE

- **N-1. Share body limit row** (§15.2): say the oversized body is sent with `Content-Type: application/json`, and give the expected results: the first share answer is `201`; the control `POST /notes` with the same body answers `413`; the control at exactly 102,400 bytes on `POST /notes` answers `201`. Without the JSON content type the share check cannot tell the parser order from no parser at all.
- **N-2. R-27 simultaneous row:** say the two requests are sent with `Promise.all` on separate connections; the order of 201 and 200 is not asserted.
- **N-3. §15.1 P** still begins "with a supervisor-assigned digits-only free `PORT`", then says "assigned fixed ports below the ephemeral range". Cut "supervisor-assigned … free" in this bullet (the supervisor's assigned port is for the demonstration, §15.3).
- **N-4. R-23.2:** say the recording source passes the request through to `crypto.randomBytes`; if it returns canned bytes, "100 distinct urls" is a property of the fake.
- **N-5. R-39.3 / R-36.5:** `GET /share/` (with the slash) is under `/share/` by D-13's predicate; the plan does not say whether it must carry the three headers (my NOTE-5, not applied).
- **N-6. Blessing:** the reader who took no part and reads the candidate and these results whole (RULES rule 18) is not named in §15.5. Not in the ruling; the supervisor may already schedule it outside §15.
- **N-7. Files touched:** nothing in §15.5 records the list of files the candidate changed (RULES §3, "What a range touched"); item 4 covers protected files and the two documents only. The ruling chose the narrower form; add one clause if you want it.
- **N-8. R-53 and the documents:** "byte-identical by diff" should name the text compared (the two tests, lines 12–39 of the baseline file); and R-54/R-55 should name `grep -n '^## F3. Public share links (built)' docs/product.md` and `sed -n 11p README.md`.
- **N-9. Advisory step:** RULES §3 says its listed commands are "the only forms used" for "everything on GitHub", and the advisory REST fetch is not one of them. The plan says "subject to authorization", which is right; keep it, and say in item 5 that if it is not authorized the record lists it as unverified and done stands (§15.5 item 5 now says "do not represent an unavailable check as passed" but not whether done waits for it).
- **N-10. The Review-only paragraph** still says R-36.5 needs "the four path tests specified in the supervisor's S7 ruling"; the row now lists four plus three negative checks. Change to "the path tests in its row".
- **N-11. x10** is cited without a path in the paragraph after the additional table; use `tsf/checks/S7/opus/experiment.md` as the paragraph below already does.

## 4. Verdict

**PASS** for the delta: all 13 ruling items are applied, every MUST FIX of `check.md` is applied, 12 of my 12 SHOULD FIX are applied or resolved by the ruling in another way (SHOULD-4 partly, see S-2), and nothing else in §15 moved. **No new MUST FIX.** Three SHOULD FIX remain (S-1 to S-3); each is a one-sentence edit in §15.1 or §15.2. If the supervisor wants them in round 2, the exact text is above; I have no objection to freezing with S-1 to S-3 recorded and fixed in the build tickets instead, but S-1 will produce flaky failures if it is not.

## 5. Not verified

The expected baseline pass/fail pattern, the stability of fixed ports under parallel files, and the Node default for test-file concurrency are **reasoned** (the concurrency default from memory of Node's documentation, not fetched today). I ran no repo test, no server, no demonstration. The statement "nothing else moved" rests on the word-level comparison of §15 at the two commits; I did not compare other sections.
