# S8 answer key: Opus (checker)

**When.** Written **before** seeing any S8 draft. Astra drafts S8 (SPEC §15, the acceptance plan). I have not opened `tsf/checks/S8/` except to write this file.

**Inputs, read-only at records `12e7a47`** (the latest records commit I have seen):
- `tsf/spec/SPEC.md` §6 (unchanged since `39176c1`) and §13 as I wrote it (`107e271`, in my worktree);
- `TRACE.md`;
- `DECISIONS.md` (D-1 to D-21). `git diff 39176c1 12e7a47` touches no entry.
- `ASSUMPTIONS.md` (A-1 to A-6);
- RULES §5;
- `src/server.js`, `test/notes.test.js`.

**Scope.** Every Must and Should requirement: R-1 to R-55, R-68, R-69. That is 57 requirements: Must 20, Should 37. Later (R-56 to R-67) is not built and not checked (SPEC §6 "Priorities").

Items are **K8-n**.

---

## 1. Check methods. A correct §15 must name these, and use each where it fits

| Code | Method | Source |
|---|---|---|
| **IP** | In-process test: `makeApp(options)` with an explicit test key, listening on port 0, driven with the global `fetch`. Never relies on the ambient `WORKSPACE_KEY`, which RULES §5.2 sets in the test environment once the key is implemented. | D-20; `test/notes.test.js:5–10`; §13.5 |
| **NET** | Raw HTTP over `node:net`, for one header sent as two lines. `fetch` cannot. | RESEARCH X1; §13.5 |
| **SPAWN** | A spawned vetted `node src/server.js`, with an explicit minimal environment (`PATH`, `PORT`, and `WORKSPACE_KEY` as the criterion says) and a **chosen free port**, not 0 (`PORT=0` prints `notely on :0`). Captures stdout and stderr. Runs in the same namespace. | §13.5; RULES §5.1 |
| **RAND** | A controlled random-bytes function passed to `makeApp`. It returns given bytes, then distinct ones; it never repeats a collision forever. A throwing variant is used for R-38.2. | D-20; §13.5 |
| **STORE** | An injected link store whose lookup or unlink throws (R-38.1, R-38.3) | D-20 |
| **FRESH** | A second `makeApp` instance, standing for a restart | A-4; R-32, R-47 |
| **REVIEW** | Code review of the candidate diff, by an agent who did not write it (RULES rule 18). TRACE's tests column says "review". | R-6.1, R-23.1, R-31.2, R-36.5, R-39.1 |
| **DIFF** | A mechanical check of the candidate: `git diff` against the baseline for the files named | R-53.1; protected files; RULES §3 commands |
| **DOC** | Reading the user's documents at the candidate after the D-11 ticket (rule 15) | R-54, R-55 |
| **PERSON** | A step only a person can do (outside this machine) | boundary, HTTPS, CI |

**Runner.** Everything machine-checked runs only as RULES §5 allows:
- `npm ci --ignore-scripts --no-audit --no-fund --no-update-notifier`, outside the namespace;
- then `node --test` from the worktree top, in the clean environment (§5.2, with no `NODE_ENV`), inside `unshare -n` with loopback up (§5.3).

**K8-1.** §15 must state this runner, and that no other command runs. No bare `npm ci`, no `npm audit`, no CI workflow, no `gh`.

## 2. Per requirement: the check I expect (K8-2 to K8-58)

A correct §15 gives every row one method, or more where a criterion needs it. A row naming only "test" without saying how (in process, raw, spawned, injected) is incomplete.

| R | Pri | Criteria | Expected check |
|---|---|---|---|
| R-1 | Must | 1.1 | IP |
| R-2 | Must | 2.1 | IP (the changed existing test passes) **plus** DIFF/REVIEW: the change is exactly D-10's, and the test keeps its name. A ruling under rule 14. |
| R-3 | Must | 3.1 | IP |
| R-4 | Must | 4.1–4.3 | IP. For 4.3 (an empty header value), IP if `fetch` sends an empty value, otherwise NET. §15 should say which. |
| R-5 | Should | 5.1–5.3 | **NET** for 5.1 and 5.2 (two header lines); IP or NET for 5.3 (one line `k, k`) |
| R-6 | Must | 6.1 | **REVIEW** only: the order unusable → repeated → missing → digest with `timingSafeEqual`; no `===` and no raw `timingSafeEqual`. It must not claim a test proves timing safety. |
| R-7 | Must | 7.1 | IP with **no key option** (`makeApp()` with no key) |
| R-8 | Must | 8.1 | IP with key `""`, plus an empty header (IP or NET, as R-4.3) |
| R-68 | Must | 68.1 | **SPAWN** (key `" k"`): the stderr line, then the DELETE requests to the spawned process → 401; the note is still listed |
| R-69 | Must | 69.1 | **SPAWN** (key `"café"`): the stderr line; DELETE with the header `café` sent as UTF-8 bytes (NET, or a spawned client that sends raw bytes), with `cafe`, and with no header → 401 |
| R-9 | Must | 9.1 | **SPAWN** (unset key): POST then GET against the spawned process |
| R-10 | Should | 10.1, 10.2 | **SPAWN**: stderr has exactly one warning line (unset or empty key) or none (key set); stdout has `notely on :<port>` |
| R-11 | Must | 11.1 | IP |
| R-12 | Should | 12.1 | IP |
| R-13 | Should | 13.1 | IP |
| R-14 | Should | 14.1, 14.2 | IP: the body exactly, and the `WWW-Authenticate` header |
| R-15 | Must | 15.1–15.3 | IP: ids in order |
| R-16 – R-20 | Should | all | IP. R-18 sends `%20` in the URL. R-20.1 sends repeated query parameters in the URL (`fetch` keeps them). |
| R-21 | Must | 21.1 | IP: the `url` matches the regex |
| R-22 | Should | 22.1–22.4 | IP, with a key option and with none |
| R-23 | Must | 23.1, 23.2 | **REVIEW** for 23.1 (the proof); IP for 23.2 (a sample, explicitly not proof) |
| R-24 – R-27 | Must/Should | all | IP. R-24.1 checks that the keys are exactly `id`, `text`, `tags`. |
| R-28 | Should | 28.1 | IP + **RAND** (the source does not return `u`'s token again) |
| R-29, R-30 | Should | all | IP |
| R-31 | Should | 31.1, 31.2 | IP + **RAND** for 31.1; **REVIEW** for 31.2 (only if the source cannot be injected; under D-20 it can, so 31.1 is the check and 31.2 is a review backup) |
| R-32 | Should | 32.1, 32.2 | **FRESH** (two instances); 32.2 also **RAND** |
| R-33, R-34 | Should | all | IP |
| R-35 | Should | 35.1–35.3 | IP. 35.1 needs a constructed alias (the same bytes, a different string; RESEARCH O-B3) that stays a valid path segment, for example the last character changed within its 2 spare bits. 35.2 needs `T` to contain a letter. A controlled source can guarantee both. |
| R-36 | Should | 36.1–36.5 | IP, including `HEAD` and `OPTIONS` through `fetch`; **REVIEW** for 36.5 |
| R-37 | Should | 37.1–37.3 | IP. `fetch` keeps `%E0%A4%A` as written (run in my S7 experiment X9, `tsf/checks/S7/opus/experiment.md`). |
| R-38 | Should | 38.1–38.4 | IP + **STORE** (38.1 lookup throws; 38.3 unlink throws); IP + **RAND** throwing (38.2); IP for 38.4 (the old route is still 500) |
| R-39 | Should | 39.1–39.3 | **REVIEW** for 39.1 (the route table); IP for 39.2 (`PUT /share/T` → 404 with the D-13 headers) and 39.3 |
| R-40 – R-46 | Must/Should | all | IP |
| R-47 | Should | 47.1, 47.2 | **FRESH** |
| R-48, R-49 | Should | all | IP, **status only** (D-15). The test is named and commented as a known weakness kept under A-3; it never asserts the body. |
| R-50 | Should | 50.1 | IP |
| R-51 | Should | 51.1 | IP: a JSON body of exactly 102,401 bytes, `Content-Type: application/json` → 413; no note created |
| R-52 | Should | 52.1 | IP: the header is present |
| R-53 | Should | 53.1 | **DIFF**: the two tests' text is byte-identical to the baseline, **and** IP: they pass |
| R-54, R-55 | Should | 54.1, 55.1 | **DOC** at the candidate, after the D-11 ticket. Not before the gate (rule 15). |

**K8-59. Coverage.** §15 must account for all 57 requirements and **every criterion id**. "All tests pass" without a criterion-by-criterion map is a FAIL. TRACE's tests column is then filled from §15's map at the build.

## 3. What stays unverified (K8-60)

§15 must state these plainly, each with its owner:
- **The boundary and HTTPS** (A-5, URGENT and unreviewed). Not built; not testable here; the namespace keeps any browser out (RULES §5.3). **PERSON**: the user.
- **CI on GitHub** (`ci.yml`). Never run in this trial: no pull requests, no `gh` (RULES §1, §5.1). **PERSON**: the user runs it.
- **The production deployment, host and key.** From the user (RULES rule 3). The strength of the key is advice only (D-17).
- **Speed.** No target (D-18). Timings may be reported for information.
- **External copies, proxy logs, previews.** Out of the app's reach (D-13).
- **Behaviour under a reverse proxy, TLS or HTTP/2** (RESEARCH, "Not established").
- **Timing safety of the whole key check.** Only the digest comparison is claimed (R-6; RESEARCH O-B4); there is no timing test.
- **Concurrency.** It is not load-tested. The one-step create (§13.2) is a review point.
- **Advisories after the dated check.** They are re-checked at build through the GitHub Advisory DB REST endpoint with a control (RESEARCH O-B16), never with `npm audit`. It is dated, and not a permanent guarantee.
- **The two §13.6 edges** (the bare `/share`; a wrong method on a malformed `/notes/<bad>/share`). Recorded, not acceptance failures.

## 4. Demonstration script (K8-61)

§15 must give a demonstration a person can read: a recorded transcript that **runs only as RULES §5 allows**.

- **The server.** The vetted `node src/server.js`, started inside `unshare -n`:
  - in the clean environment, with `PORT=<chosen digits>`;
  - with `WORKSPACE_KEY=tsf-local-<worktree name>` (RULES §5.2), never a real key.
- **The client.** A client inside the **same** `sh -c` (a small Node script outside the repo, using `fetch` and `node:net`) runs this sequence, and prints each status and body:
  1. create two notes with tags;
  2. AND filter;
  3. delete without the key → 401 with the challenge;
  4. with a wrong key → 401;
  5. with the key → 204;
  6. share a note → 201 `/share/<token>`;
  7. read it → 200 `{id, text, tags}` with the three headers;
  8. share again → 200, same url;
  9. revoke → 204;
  10. read again → 404;
  11. `GET /share/%E0%A4%A` → 404 JSON, no stack.
- **Startup.** The startup line, and the D-1 warning when the server is started a second time with no key.
- **Stop and record.** The server is stopped. The transcript is recorded under `tsf/checks/…` by whoever runs it, with the exact command.
- **Not allowed:** a browser (the namespace is unreachable from outside, RULES §5.3), running outside the namespace, a live service, any real data.

## 5. Definition of done (K8-62)

A correct §15 defines done as **all** of the following:
1. `node --test` exits 0, run as in §1, on the exact candidate commit.
2. Every Must and Should criterion (57 requirements) is checked by its §2 method, with evidence. TRACE's `tickets`, `tests` and `result` columns are filled, with "review" plus the reviewer for the five review criteria.
3. The existing tests: two unchanged (R-53, DIFF), and one changed only as D-10 rules (R-2).
4. **No new dependency**: `package.json` and `package-lock.json` unchanged. **No protected file changed** except by a ticket that names it (RULES §4, rule 16): `ci.yml` and `.gitignore` unchanged.
5. The user's documents changed exactly as D-11 says (R-54, R-55), and nothing else in them (rule 15).
6. The advisory re-check is recorded, dated, with zero hits for the locked versions, or any hit raised.
7. The demonstration transcript is recorded (§4).
8. A secret scan of the change finds nothing. No real key anywhere.
9. **Nothing from Later is built.**
10. The unverified list (§3) is handed to the user, with **the steps only the user can do** (§16), including that **deploying empties the store** (A-4).
11. Every check was made by an agent other than the builder (RULES rule 18).

## 6. Traps a careless §15 would fall into

1. Saying the boundary, HTTPS or CI is verified (K8-60).
2. Tests that set `process.env.WORKSPACE_KEY`, or rely on the ambient key, instead of `makeApp(options)` (D-20). Spawned processes inheriting the environment instead of an explicit one.
3. Using `fetch` for repeated headers (it joins them) (R-5).
4. `PORT=0` for the spawned server. A test file named `*server.js` (it would start a server). A test-named file under `tsf/`.
5. Asserting the 500 **body** of R-48 or R-49 (D-15).
6. A random source that collides forever; the 100-token sample presented as proof of unguessability (R-23).
7. Leaving out HEAD/OPTIONS, the old-route control R-38.4, or fault injection for R-38.
8. A demonstration in a browser, outside the namespace, or with `NODE_ENV` set; `npm audit`; bare `npm ci`; CI run locally.
9. Counting a Later requirement as done, or checking R-54/R-55 before the gate.
10. Checking R-53 by passing alone, without the byte comparison.
11. One check for a requirement with several criteria, when the criteria need different methods (for example R-31, R-36, R-38, R-39).
12. No owner given for each unverified item.

## 7. What I checked and what I did not

**Ran:**
- read-only git on records: `log 39176c1..12e7a47`, `diff --stat`, `diff` of the entries (none), section headings at `12e7a47`;
- `ls` of `tsf/checks/S8` names only (I saw that the `s8check` folder exists; I did not open it);
- a commit with a secret scan.

**Read:** the inputs, as in this run's context: §6 at `39176c1` and §13 as I wrote it.

**Not opened:** `tsf/checks/S8/` contents; any other key.

**Not done:** no product code, no fetch, no `gh`/push.
