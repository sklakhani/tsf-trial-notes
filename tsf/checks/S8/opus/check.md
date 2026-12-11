# S8 check: Opus (checker) on Astra's draft of SPEC §15 (acceptance plan)

**What I compared.**
- Records `01d29e8747ae74db10c5a42096c70e9b889de107`, read-only with `git show`: `tsf/spec/SPEC.md` §15 (lines 783–884) and `tsf/checks/S8/astra/draft-note.md`.
- My key, `tsf/checks/S8/opus/key.md` (`42d9ab2`, committed before the draft).
- D-22, which is new since my key (accepted: on a malformed `/notes/<bad>/share`, a wrong method answers the share router's 404 JSON).
- **Not read:** s8check's key.

`S:n` is a line of SPEC.md at `01d29e8`. The draft was written on SPEC `58505a3`; Astra's note says the S7 ruling (the `/share/` predicate) and D-22 were taken from the supervisor's message.

---

## 1. Where draft and key differed, I went to the source

- **Coverage of every criterion. [ran]** I wrote a `python3 -I` script over SPEC at `01d29e8`. It extracted every `- **R-n.m**` criterion id from §6.1 to §6.5 (Must and Should only: Later, §6.6, is excluded) and checked that each appears in §15. Result: **96 criteria in §6; missing from §15: none.**
- **Can `fetch` send an empty header value? [ran] X11**, a throwaway in the clean environment under `unshare -n`. A `node:http` server echoed what it received. `fetch` sent with `{"X-Workspace-Key": ""}`, and the server got `{"distinct":[""],"raw":1}`: one raw line, with an empty value. So the draft's **I** (in-process, `fetch`) is valid for R-4.3 and R-8.1. My key had left that open ("IP if fetch sends an empty value, otherwise NET"). Not committed (rule 12).
- **The spawned server's port.** The draft (S:791, S:851) uses "a supervisor-assigned digits-only free `PORT`", with a bind check and serialised tests. §13.5 (mine, at `321330e`) uses a port chosen by binding 0 and closing, best effort, with one retry. RULES §5.2 says: "`PORT` | only for the server: the agent's assigned port, digits only". **The draft follows RULES §5.2 more literally than my §13.5 does.** See N-1, which is about my own section.

## 2. PASS / FAIL per key item

### Methods and runner

| Key item | Verdict | Evidence |
|---|---|---|
| K8-1 The runner only; no bare `npm ci`, `npm audit`, CI or `gh` | **PASS** | S:793: install by the vetted command outside the namespace, then `node --test` from the worktree top inside it; "`NODE_ENV` is not set"; "Commands or candidate scripts not covered by RULES §5 must be vetted". S:873: "No `gh` or `npm audit`". S:871: CI "never runs here". |
| Method codes | **PASS** | S:789–792: **I** (with an explicit option, "never inherited from ambient `WORKSPACE_KEY` (D-20)"), **N** (`node:net` or `node:http`; "Do not rely on a client that coalesces duplicate header fields"), **P** (spawned, explicit clean environment, stdout and stderr captured, "serialize and handle bind failure"), **C** (a random source, or a store fake that throws; "Never use a public fault endpoint"), **F**, **V**. My DIFF and DOC fold into V; PERSON goes to the owner table in §15.4. |

### Per requirement (K8-2 to K8-58)

All 57 requirements, and every one of their criteria, are mapped (§1). Each mapping agrees with my key's expected method, except where noted.

| Requirement(s) | Verdict | Note |
|---|---|---|
| R-1, R-3, R-7, R-11 to R-17, R-19 to R-22, R-24 to R-27, R-29, R-30, R-33, R-34, R-40 to R-47, R-50 to R-52 | **PASS** | I (F where needed); matches the key |
| R-2 | **PASS** | I + V, citing D-10 |
| R-4, R-8 | **PASS** | I is valid for the empty header (X11) |
| R-5 | **PASS** | N for all three; my key allowed IP for 5.3 |
| R-6, R-23.1, R-39.1, R-54, R-55 | **PASS** | V, review only. R-6 says "not a timing benchmark"; R-23.1 says "Sampling is not proof of a CSPRNG". |
| R-9, R-10, R-68, R-69 | **PASS** | P (+N for raw UTF-8 bytes). R-10.1 tests unset and empty separately. |
| R-18 | **PASS** | I (retained space) |
| R-23.2 | **PASS** | I; a sample |
| R-28, R-31, R-32 | **PASS** | I + C (and F). R-28's note follows D-5 ("do not assert absolute non-reuse"). R-31.2 is a conditional review. |
| R-35 | **PASS** | I + C (the alias, the case change, `/SHARE/T`) |
| R-36 | **PASS** (N-2) | 36.1 to 36.4 by I. 36.5 by V **plus** I on `/share`, `/SHARE` (none of the three headers) and `/share/T`, `/SHARE/T` (all three), exactly as S7 ruling 1 item 1 says. "§13's prefix mount is being corrected": see N-2. |
| R-37, R-39.2, R-39.3 | **PASS** | I/N, with D-22's `PUT /notes/%E0%A4%A/share` → 404 JSON recorded under R-37 and R-39 |
| R-38 | **PASS** | I + C for each throw. 38.4: the old route still 500, status only. |
| R-48, R-49 | **PASS** | "assert **status only**, never stack body; tests named/commented as frozen weakness (D-15)" |
| R-53 | **PASS** (N-3) | "I + V: run and inspect that the two named pre-existing tests pass unmodified". "Inspect" is not stated as a byte comparison. |
| K8-59 Criterion by criterion; TRACE filled per criterion | **PASS** | S:785: "Record each criterion separately in TRACE's tests and result columns … do not mark a whole row pass when one criterion lacks evidence". 96 of 96 are present. |

### Unverified work (K8-60)

| Sub-item | Verdict | Evidence |
|---|---|---|
| Boundary and HTTPS; host | **PASS** | S:869 |
| CI never run | **PASS** | S:871 |
| Production key | **PASS** | S:870 (D-16, D-17) |
| Speed (D-18) | **PASS** | S:872 |
| External copies, logs | **PASS** | S:874 |
| Advisories, dated re-check | **PASS** | S:873, S:881 |
| Timing of the whole key check | **PASS** | R-6.1 row ("not a timing benchmark") |
| **The concurrency check named in §11** | **FAIL** | §11 Reliability (S6, spliced) says: "Two simultaneous share POSTs for one note return one token: test this under D-5/D-21's synchronous handlers." §15 maps no test for it, and does not list it as unverified. → S-1. |
| **The other §11 measurable checks** | **FAIL** | §11 Security: "Test and review that the key is neither returned nor written by the app". §11 Privacy: "no request log; capture process output in a test". §11 Privacy: "0 bytes of note data to disk and … 0 bytes to outside services … check by code review and isolated execution". §15 maps none of these. → S-1. |
| Proxy, TLS, HTTP/2 | **NOTE** | Not named. It is covered in spirit by the boundary row. |
| The §13.6 edges | **PASS** | The bare `/share` (R-36.5 row) and D-22 (R-37/R-39 rows) |

### Demonstration (K8-61)

| Sub-item | Verdict | Evidence |
|---|---|---|
| Runs only as RULES §5 allows | **PASS** | S:851: vetted commands; `env -i`; `unshare -n sh -c` with loopback up; the server and client in **the same** `sh -c`; `WORKSPACE_KEY=tsf-local-<worktree name>`; "No browser … real note or production key". |
| The sequence | **PASS** (N-4) | S:855–859 cover create, AND filter, delete 401/401/204, share 201, repeat 200, read with headers, HEAD/OPTIONS, wrong method, malformed path, revoke → 404, deleting a note ends its link, and restart → empty with the old link at 404. **The D-1 warning on a keyless start is missing.** |
| Recorded | **PASS** | S:859: "retain only redacted output and a dated result with exact candidate hash". Where it is filed is not said (N-4). |
| Limits of the demonstration | **PASS** | S:861 |

### Definition of done (K8-62)

| Point | Verdict | Where |
|---|---|---|
| 1. `node --test` exits 0 on the exact candidate | **PASS** | S:878 |
| 2. Every criterion has evidence; TRACE filled | **PASS** | S:879 |
| 3. R-53 / R-2 | **PASS** | S:878 ("no weakened/removed tests except a recorded ruling such as D-10/D-15") |
| 4. No new dependency; protected files | **PASS** | S:880. `package.json` and the lockfile are protected files, so this covers dependencies. |
| 5. D-11 documents exactly | **PASS** | S:880 |
| 6. Advisory re-check | **PASS** | S:881 |
| 7. Demonstration | **PASS** | S:878 |
| 8. Secret scan | **PASS** | S:881 |
| 9. No Later | **PASS** | S:879 |
| 10. The unverified list and the user's steps, including data loss on restart | **PASS** | S:882 |
| 11. **Checks made by an agent other than the builder** (RULES rule 18) | **FAIL** (minor) | Not stated. "a named person inspects" (S:785) does not require independence. → S-2. |

### Traps (key §6)

All are avoided, except trap 4 in part. The rule that **a test file must not be named `*server.js`** (§13.5) is not repeated in §15. → N-5.

**Tally.**
- K8-1, K8-2 to K8-59: all **PASS**.
- K8-60: 9 sub-items PASS, **2 FAIL** (the §11 checks), 1 NOTE.
- K8-61: PASS, with a NOTE.
- K8-62: 10 PASS, **1 FAIL** (minor).

## 3. Defects

### MUST FIX

None.

### SHOULD FIX

**S-1. §15.2 (before S:847) or §15.4: the measurable checks that §11 names are not mapped.**

**Fix:** add these rows to the §15.2 table, before "Review-only criteria":

> "| §11 Reliability: one token per note under simultaneous requests | **I:** two simultaneous `POST /notes/:id/share` for one note with no link (`Promise.all`); one answers 201 and the other 200, with the same url (D-5, D-21). Recorded in TRACE under R-27. One pair is an example, not a load test. |"

> "| §11 Security: the key is never in a response or an output | **P + V:** across the P runs (R-9, R-10, R-68, R-69), assert that the configured key string appears in no response body or header, and not on stdout or stderr. **V:** review that no code path writes the key. Output capture alone is not proof (§11). |"

> "| §11 Privacy: no request log; nothing written to disk or sent out | **P + V:** a P run serving several requests writes only the listen line, plus the D-1/D-16 warning where it applies, to stdout and stderr. **V:** review that the code has no file writes and no outbound calls. |"

The first row's evidence: a throwaway showed one such pair giving 201 and 200 with one url (S7 x10, `tsf/checks/S7/opus/experiment.md`).

**S-2. §15.5, item 2: independence of review.**

**Fix:** append:

> "Each review is made by an agent who did not write the code under review, and each test result is checked by an agent other than the builder (RULES rule 18)."

### NOTE

- **N-1. About my own §13, not this draft: how the spawned server's port is chosen.** §15 says "a supervisor-assigned digits-only free `PORT`", which follows RULES §5.2 ("the agent's assigned port"). §13.5 (my `321330e`) says the test chooses a free port by binding 0 and closing it. **Proposed reconciliation, for the supervisor:** use the assigned port; when a test needs several spawned servers, run them one after another on the same assigned port, or let the supervisor assign a small range. I can align §13.5 if the supervisor rules it; I have not changed it.
- **N-2. S:832, R-36.5 row: "§13's prefix mount is being corrected".** §13 now uses the `/share/` predicate (with the slash, ignoring case), confirmed by throwaway x10. Bare `/share` and `/SHARE` carry no headers (`321330e`, §13.2, §13.6). **Fix after the splice:** "§13.2 sets the headers by a `/share/` predicate (S7 ruling 1; x10)".
- **N-3. S:844, R-53 row.** **Fix:** "…pass, and that their text is byte-identical to the baseline (`git diff` of those test bodies)".
- **N-4. §15.3.**
  - Add a step 0: "Start the server once with `WORKSPACE_KEY` unset and record the stderr line `notely: WORKSPACE_KEY is not set or is not usable …` (D-1); stop it."
  - Say where the transcript is filed, for example `tsf/checks/<stage>/<name>/demo.md`.
- **N-5. §15.1, P or the last bullet.** Add: "No test file may be named `*server.js`; the entry block listens when `process.argv[1]` ends with `server.js` (§13.5)."
- **N-6. §15.4.** Behaviour under a reverse proxy, TLS or HTTP/2 is not established (RESEARCH, "Not established"). It could be named in the boundary row.

## 4. Checked / not checked

**Ran:**
- read-only `git -C records`: `cat-file`, `log 78cd7c8..01d29e8`, the entries diff (none since D-22), `show` of SPEC and the draft note;
- the `python3 -I` coverage script (96 of 96);
- **X11** (clean environment: `env -i HOME=/root/work/tsf-wt/home/3-01-opus PATH=/usr/bin:/bin:/usr/sbin LANG=C.UTF-8 TMPDIR=…`; `unshare -n sh -c "ip link set lo up && node …/x11-emptyhdr.mjs"`), not committed;
- a commit with a secret scan.

**Not checked:**
- s8check's key;
- that the demonstration's client will be vetted (outside this stage);
- whether §15's numbers match TRACE once the supervisor splices §13 and §15 together.

**Not done:** no write to records, no fixes, no `gh`/push/fetch, no product code.
