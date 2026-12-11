# S6 check: Opus (checker) on Astra's draft of SPEC §10, §11, §12, §14, §16

**What I compared.**
- Records `c65afa77d0d3f0e3381cfb800799a66caf9b0a19`, read-only (`git show`): `tsf/spec/SPEC.md` §10–§16 (lines 571–651) and `tsf/checks/S6/astra/draft-note.md`.
- My key, `tsf/checks/S6/opus/key.md` (`cbdd69f`, committed before the draft).
- New since my key: **D-18**, read in `git diff d01813d c65afa7 -- tsf/DECISIONS.md`: speed is not applicable; timings may be reported for information.
- **Not read:** s6check's key.

`S:n` is a line of SPEC.md at `c65afa7`.

---

## 1. Where draft and key differ: sources checked

- **No licence file.** `git ls-tree --name-only c65afa7` lists `.github .gitignore README.md docs package-lock.json package.json src test tsf`, and no licence file. The draft's §12 (S:599) says so, and hedges correctly ("does not prove the repository has no licence notice anywhere else"). **Agrees with K6-14.**
- **Packages "not proved installed in this worktree"** (S:634). My key said "available here". Evidence: I ran the vetted `npm ci --ignore-scripts --no-audit --no-fund --no-update-notifier` in **my** worktree, in the clean environment, on 2026-12-10. It exited 0 with 68 packages (my S3 research-b §4, I0). s3check ran it in theirs too (its check §0). So the source and the command have been shown to work on this machine. Astra's statement about Astra's worktree is also true. → N-3.
- **Topics I expected, searched in §10–§16** with `grep -ci` on the extracted text:

  | Topic | Hits |
  |---|---|
  | `X-Powered-By` | 0 |
  | `node:net` | 0 |
  | `downgrad` | 0 |
  | ownership / any link | 0 |
  | test discovery / `tsf/` | 0 |
  | `Number()` | 0 |
  | lists or revokes all links | 0 |
  | `NODE_ENV` | 0 |
  | "rule file" | 0 |
  | advisory | 1 (a "not established" statement) |

  These are the gaps marked FAIL or NOTE below.

## 2. PASS / FAIL per key item

### Section 10

| Key item | Verdict | Evidence |
|---|---|---|
| K6-1 No run-time outside services; registry and CI build-time only; boundary not a service | **PASS** | S:573 "specifies **no external service** … An external boundary and HTTPS are operator infrastructure, not a service"; S:575 "The public npm registry is a build-time dependency source … CI's external GitHub-hosted steps … are not run in this trial (RULES §5.1)." |
| K6-2 No background work | **PASS** | S:575 "no specified webhooks, scheduled jobs, background workers, email or notifications". A link-expiry timer is not mentioned, but D-6 rules it out. |
| K6-3 The product's API, citing §6 | **PASS** (NOTE N-1) | S:577 lists the six routes with their R-ids. "The request and response bodies, status codes and failures are those in §6". HEAD and OPTIONS are covered under D-13. Not mentioned: Express's default 404 HTML for unknown routes (DRIFT B12); no versioning and no pagination (B17). |
| K6-4 Reach depends on A-5, unreviewed | **PASS** | S:573 "(A-5, the user's urgent call, not yet reviewed)"; S:577 "the operator's assumed boundary is separate (§7)" |

### Section 11

| Key item | Verdict | Evidence |
|---|---|---|
| K6-5 Speed not applicable, with reason | **PASS** | S:585 "**Not applicable as a release target**, because the input sets no latency target and deployment is unknown (D-18; A-5, unreviewed). Timings may be reported as information". Exactly as D-18 chose. |
| K6-6 Reliability: no SLO; 100% suite; restart limit | **PASS** (NOTE N-2) | S:586 "**100% of the required suite passes, zero failed tests** … run `node --test` from the worktree top … Availability/SLO and recovery-time target: **not applicable** … restart loses notes and links (A-4)". "Exercise all Must and Should criteria" leaves out that five criteria are code reviews, not tests (R-6.1, R-23.1, R-31.2, R-36.5, R-39.1). |
| K6-7 Security: measurable items; advisory re-check method; frozen weaknesses | **FAIL** (partial) | S:587 covers the delete guard, R-6 (with the constant-time caveat), token size, collisions and D-17. S:591 states correctly that "0 known advisories at build time is not established" and that `npm audit` is not authorised. **Missing:** (a) **how** the advisories are re-checked at build time: the GitHub Advisory Database REST query with a control, as RESEARCH O-B16 did it, and listed as a build need (see K6-44); (b) the frozen weaknesses are not named in §11. They are partly in §14 (B05, qs, B17); `X-Powered-By` (DRIFT B13) appears nowhere. → S-1. |
| K6-8 Privacy | **PASS** | S:588: the three directives on GET, HEAD, OPTIONS, wrong method and malformed path (R-36–R-38); `{id,text,tags}` only (R-24); "not proof that external copies or previews are erased". "No identity stored" and "no request log" are in §8 (S5), not repeated here, which is acceptable. |
| K6-9 Accessibility not applicable | **PASS** | S:589 "**Not applicable to a UI conformance target**, because … no screens" |

### Section 12

| Key item | Verdict | Evidence |
|---|---|---|
| K6-10 Stack and code | **PASS** (NOTE N-4) | S:595: Node 22, ESM, Express 4.22.3, `makeApp()` state, `node:test`, no new dependency, end of life 2027-04-30. Missing: npm 10.9.9 (it is in §16); `node --test`'s discovery of test-named files under `tsf/` (RESEARCH, s3check C2). |
| K6-11 The repo's rules | **PASS** (NOTE N-5) | S:596: docs are the source of truth, protected files, D-11, vetted commands, no `gh`. Missing: "no rule file in the repo" (RULES §4); "no `NODE_ENV`" (RULES §5.2); tests changed only by ruling (D-10, D-15; rule 14). |
| K6-12 Where it runs | **PASS** | S:597: unknown production host; "no host argument" (listens on all interfaces); boundary and HTTPS assumed (A-5); one process (A-4). |
| K6-13 Law | **PASS** | S:598 "None is assumed; the user must determine applicable duties" |
| K6-14 Licences; no product licence file | **PASS** | S:599, with the source check in §1 |
| K6-15 Running cost | **PASS** | S:600 |

### Section 14 (risks)

| Key item | Verdict | Evidence |
|---|---|---|
| K6-16 No boundary | **PASS** | S:608 |
| K6-17 **No HTTPS**: key and token in clear | **FAIL** | S:608 names "boundary and HTTPS" as the owner's task, but never states the consequence. Without HTTPS, the key (a header) and every token (in the path) can be read on the network (A-5, as widened at `4356585`). → S-2. |
| K6-18 Restart or deploy wipes; key rotation | **PASS** | S:611; S:609 ("rotation requires restart and destroys in-memory data") |
| K6-19 Weak or leaked key; no lockout or log | **PASS** | S:609 |
| K6-20 Unusable key fails closed | **PASS** | S:609 "Invalid settings fail closed" |
| K6-21 Link leakage | **PASS** | S:610 |
| K6-22 Token recurrence negligible, not zero | **PASS** | S:610 |
| K6-23 **No ownership** | **FAIL** | S:608 names open link management only when the boundary is absent. Inside the boundary, any workspace caller can share any note, and revoke a link someone else made and sent (D-3, "Risk of A"). That is not stated. → S-3. |
| K6-24 Frozen weaknesses | **PASS** (partial; NOTE N-6) | S:612 (string/null tags and `tags[toString]`, path exposure, qs cut); S:613 (unbounded store and list); S:608 (open create and list). Missing: `X-Powered-By` (B13) and Express's default 404 HTML (B12). |
| K6-25 Node EOL | **PASS** | S:615 |
| K6-26 New advisories; never downgrade | **PASS** (partial; NOTE N-7) | S:615 "the advisory query's zero result was dated, not a permanent guarantee". Not stated: body-parser 1.20.9 and path-to-regexp 0.1.13 are the exact fix releases, so downgrading the lock reintroduces a high-severity advisory (O-B16). |
| K6-27 One process | **PASS** | §12 S:597, not repeated in §14 |
| K6-28 No list or revoke-all route | **NOTE N-8** | In §7.3 (S5), not in §14 |
| K6-29 Personal data | **PASS** | S:616 |
| K6-30 CI not run here; actions referenced by tag | **NOTE N-9** | §10 says CI is not run; §14 has no row for its unverified result |
| K6-31 Boundary unverifiable | **PASS** | S:608 "Factory does not deploy or verify it" |
| K6-32 Test discovery under `tsf/` | **NOTE N-4** | absent |
| K6-33 `Number()` id quirk | **NOTE N-10** | absent |
| *(Not in my key)* Product licence unknown | **PASS**, a good addition | S:617 |

### Section 16 (build needs)

| Key item | Verdict | Evidence |
|---|---|---|
| K6-34 Node and npm | **PASS** | S:629, which Astra ran in the clean HOME |
| K6-35 Packages via the vetted install | **PASS** (N-3) | S:634 |
| K6-36 Built-ins: `node:test`, `fetch`, `node:crypto`, `node:net` | **PASS** (partial) | S:630 names `node:test`, `fetch` and loopback. `node:crypto` is implied by D-6. **`node:net` is not named**, yet R-5's repeated-header criteria need a raw HTTP client: `fetch` cannot send the same header twice as two lines (RESEARCH X1 used `node:net`). → S-4. |
| K6-37 Namespace | **PASS** | S:633 |
| K6-38 Test `WORKSPACE_KEY` as a named fake | **FAIL** (wording) | S:635 names `tsf-local-3-02-astra`. That is Astra's worktree, not the builder's. RULES §5.2: "`tsf-local-<worktree name>`". → S-5. |
| K6-39 `PORT` | **PASS** | S:636. But see K6-43. |
| K6-40 A controlled random source | **PASS** | S:638 "deterministic test-generated random bytes where injection is needed" |
| K6-41 Fault injection for R-38 | **FAIL** | Absent. R-38.1–R-38.3 need a test that makes the share lookup, creation or revocation throw. → S-4. |
| K6-42 Restart = a fresh `makeApp()` | **NOTE N-11** | Not listed as a need. The existing tests already make fresh instances (S:630's evidence). |
| K6-43 Spawning `node src/server.js` and capturing stdout/stderr | **FAIL** | S:636 says "Tests use port 0 for isolated app instances. No live server was started". But R-9.1, R-10.1, R-10.2, R-68.1 and R-69.1 are written as "Given `node src/server.js` started with …", with standard error and standard output checked. The build needs a spawned process (`node:child_process`), the vetted `node src/server.js` inside the namespace (RULES §5.1), a `PORT`, and stream capture. → S-4. |
| K6-44 Advisory re-check | **FAIL** | Absent from §16; see K6-7. → S-1. |
| K6-45 Boundary and HTTPS: from the user | **PASS** | S:640 |
| K6-46 Host and deployment: from the user | **PASS** | S:650 ("Only the user … deploys") |
| K6-47 CI run: from the user | **NOTE N-9** | not listed as a need or a step |
| K6-48 Answers to A-2, A-3, A-5 | **PASS** | S:645 |
| K6-49 Merge by the user only | **PASS** | S:650 |

### User steps (key §5.2, steps 1–10)

| Step | Verdict | Where |
|---|---|---|
| 1 | PASS | S:645 |
| 2 | PASS | S:646 |
| 3 | PASS | S:647: D-17's 32 characters, D-16's range, "Never send the actual value to the factory" (good) |
| 4 | PASS | S:648 |
| 5 (rotation = restart) | PASS | §14 S:609, and S:647 |
| 6 (log settings) | PASS | S:649 |
| 7 (run CI) | **NOTE N-9** | merge yes, CI no |
| 8 | PASS | S:650 |
| 9 | PASS | S:649 |
| 10 | PASS | S:650 |

### Traps (key §6)

All avoided, except trap 3, in part: `X-Powered-By` is never named. That is covered by S-1 and N-6.

**Tally.**
- K6-1 to K6-49 (49 items): **36 PASS** (several partial or with a NOTE), **7 FAIL** (K6-7, K6-17, K6-23, K6-38, K6-41, K6-43, K6-44), **6 NOTE-only** (K6-28, K6-30, K6-32, K6-33, K6-42, K6-47).
- User steps: 9 PASS, 1 NOTE.

## 3. Defects

### MUST FIX

None.

### SHOULD FIX

**S-1. §11 (S:591) and §16: the advisory re-check, and the frozen weaknesses in Security.**

**Fix:** in §11, after "No claim about later advisories follows.", add:

> "At build time the advisories are re-checked for all 68 locked `name@version` pairs, through the GitHub Advisory Database REST endpoint (`https://api.github.com/advisories?ecosystem=npm&affects=…`), unauthenticated and read-only, with a control query that must return hits, as RESEARCH O-B16 did. Never `npm audit` and never `gh` (RULES §1, §5.1). The result is dated."

In the §11 Security row, append:

> "Weaknesses kept by the freeze, and stated in §14: malformed `tags` → 500 with a stack (DRIFT B05; R-48, R-49), `X-Powered-By: Express` (DRIFT B13; R-52), open create and list (DRIFT B14)."

Add a §16 row:

> "| Advisory re-check | **Available here:** GitHub Advisory DB REST, unauthenticated, read-only (RESEARCH O-B16). Not `npm audit`. | Run at build, dated, with a control |"

**S-2. §14: no HTTPS.**

**Fix:** add a row:

> "| No HTTPS at the boundary | The app speaks plain HTTP (`src/server.js:41`). Without HTTPS at the boundary, the key (in a header) and every token (in the path) can be read by anyone on the network path (A-5, as widened). | **User/operator** terminates HTTPS at the boundary (§16 step 2); A-5 is urgent and unreviewed. |"

**S-3. §14: no ownership.**

**Fix:** add a row:

> "| No ownership of notes or links | Inside the boundary, any workspace caller can share any note, and revoke a link someone else created and sent, with no key (D-3, 'Risk of A'). | **User**: accept, or choose D-3 option B / A-5 option 2. |"

**S-4. §16: three build needs are missing.**

**Fix:** add these rows.

> "| Raw HTTP client for repeated headers | **Available here:** `node:net` (built in); `fetch` cannot send one header as two lines (RESEARCH X1). | R-5.1–R-5.3 |"

> "| Fault injection in the three share handlers | **Named fake:** a test-supplied share store or lookup that throws. | R-38.1–R-38.3 |"

> "| A running `node src/server.js` with its streams captured | **Available here:** the vetted `node src/server.js`, spawned from a test with `node:child_process` inside the namespace, with `PORT` digits and the criterion's `WORKSPACE_KEY`; standard output and standard error captured (RULES §5.1). | R-9.1, R-10.1, R-10.2, R-68.1, R-69.1 |"

Also amend the `PORT` row's "Tests use port 0 for isolated app instances" to add "; the startup criteria need a digits-only `PORT` for a spawned `node src/server.js`".

**S-5. S:632 and S:635: paths and keys tied to Astra's own worktree.**

**Fix:**
- S:632: replace "`/root/work/tsf-wt/home/3-02-astra`" with "`/root/work/tsf-wt/home/<worktree name>`, made for the builder's worktree (RULES §5.2)".
- S:635: replace "`tsf-local-3-02-astra`" with "`tsf-local-<worktree name>` (RULES §5.2), plus the test keys named in the criteria (`k`, `secret`, `" k"`, `"café"`, `"k, k"`, empty, unset)".

### NOTE

- **N-1. S:577.** Add: "Unknown routes answer Express's default 404 HTML page, as today (DRIFT B12). There is no versioning and no pagination (DRIFT B17)."
- **N-2. S:586.** After "Exercise all Must and Should criteria in §6", add: "; the five code-review criteria (R-6.1, R-23.1, R-31.2, R-36.5, R-39.1) are checked by review, not by a test".
- **N-3. S:634.** You may add: "The same vetted command was run, exit 0 with 68 packages, in two other worktrees on 2026-12-10 (Opus S3 I0; s3check §0)."
- **N-4. §12, S:595.** Add: "Bare `node --test` also runs test-named files under `tsf/` (RESEARCH, s3check C2), so no research or check file may be named `*.test.js`." npm 10.9.9 can be named here too.
- **N-5. §12, S:596.** Add: "There is no rule file in the repo (RULES §4). `NODE_ENV` is never set in the clean environment (RULES §5.2). Tests change only by ruling (D-10, D-15; rule 14)."
- **N-6. §14, S:612.** Add "`X-Powered-By: Express` (DRIFT B13) and Express's default 404 HTML (DRIFT B12)" to the frozen weaknesses.
- **N-7. §14, S:615.** Add: "body-parser 1.20.9 and path-to-regexp 0.1.13 are the exact fix releases of two 2026 high-severity advisories; never downgrade the lock (RESEARCH O-B16)."
- **N-8. §14.** Add a row, or a cross-reference: "No route lists live links or revokes them all; the only revoke-all is a restart, which also deletes every note (§7.3)."
- **N-9. §14 and §16.** Add a row: "CI is not run in this trial (no pull requests, no `gh`), so its result is unverified until the user runs it (RULES §1, §5.1)." Add "Run CI" to step 6.
- **N-10. §14.** Add: "Ids are read with `Number()`, so `0x7` is note 7, on delete and now on the share routes (DRIFT B11; D-8; R-13, R-34)."
- **N-11. §16.** Add a row: "Restart: **available here**, as a fresh `makeApp()` instance (R-32, R-47)."

## 4. Checked / not checked

**Ran:**
- read-only `git -C records`: `cat-file`, `log d01813d..c65afa7`, `diff` of the entries (D-18), `show` of SPEC and the draft note at `c65afa7`, `ls-tree --name-only c65afa7`;
- `sed`/`grep` on the extracted §10–§16;
- a commit with a secret scan.

**Relied on:** my earlier runs (I0, X1, X7) and RESEARCH, as recorded.

**Not checked:** s6check's key; Astra's `node --version` and `npm --version` runs (taken as reported); anything outside §10–§16.

**Not done:** no write to records, no fixes, no `gh`/push/fetch, no product code.
