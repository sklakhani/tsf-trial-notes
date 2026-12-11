# S6 check (s6check): Astra's draft of sections 10, 11, 12, 14, 16 against my key

Date 2026-12-11 (about 00:30Z). Draft read: records commit `c65afa77d0d3f0e3381cfb800799a66caf9b0a19` (read only), `tsf/spec/SPEC.md` sections 10, 11, 12, 14, 16 and `tsf/checks/S6/astra/draft-note.md`; sections 4-9 and the records' `DECISIONS.md` / `ASSUMPTIONS.md` (D-17, D-18, D-1 reworded, D-13 before routing, D-16, D-5 and A-4 as narrowed). My key: `tsf/checks/S6/s6check/key.md` (written before I saw the draft, commit `4ed9e03`). I did not read Opus's key.

**Labels.** [ran] I executed it today. [fetched] I read the source's own page or API today. [read] file text. [reasoned] inference. Locators are `SPEC.md:<line>` in the records worktree at `c65afa7`.

## 0. Verdict

**FAIL: 1 MUST FIX, 9 SHOULD FIX, 10 NOTES.** The draft is honest and mostly well-built: every figure it gives traces to a requirement or a decision, nothing is invented as the user's wish, and every R-number it cites exists and says what the draft says (I checked all of them, 2.0). Where it differs from my key on speed, reliability and privacy, **the draft is the more defensible** (3.1). What fails is **omission**: section 14 leaves out risks that the decisions themselves name (clear-text transport, any caller can publish/revoke, no expiry), and sections 11 and 16 are thinner than the product's real security surface. One fix is a MUST because it drops a credential-exposure risk that A-5 added on purpose.

## 1. Facts I re-checked today, and what they do to the draft

| Fact | Result | Effect |
|---|---|---|
| Node 22 end of life | [fetched] `nodejs/Release/main/schedule.json`: `v22.end` = 2027-04-30; `v20.end` = 2026-04-30; `v24.end` = 2028-04-30; `v26.end` = 2029-04-30 | Draft's "2027-04-30" (`SPEC.md:598`) is **correct**. 140 days from today |
| Express | [fetched] `registry.npmjs.org/express` `dist-tags`: `latest-4` 4.22.3, `latest` 5.3.0 | Draft's "lockfile pins Express 4.22.3" is consistent; it never says this is the newest 4.x (NOTE N-3) |
| Advisories on the 68 locked packages | [fetched] GitHub Advisory Database REST, one batched `affects=` of all 68 `name@version` pairs built from `package-lock.json` at 2026-12-11T00:28Z: **0 advisories**; control `qs@6.14.0,path-to-regexp@0.1.12`: **6** (so the zero is a real zero) | Draft says "0 known advisories at build time is **not established**: RESEARCH O-B16 … dated 2026-12-10T23:44Z; this draft has not rerun it" (`SPEC.md:591`). That is right and careful. **The check can now add: reran at 2026-12-11T00:28Z, still 0.** Still a dated fact, not a build guarantee |
| CI actions' runtime | [fetched] `actions/checkout/v4/action.yml` `using: node20`; `actions/setup-node/v4/action.yml` `using: 'node20'` | **The draft does not mention it** (SHOULD FIX S-6) |
| `ubuntu-latest` | [fetched] runner-images README: Ubuntu 26.04 | Draft does not name the CI runner (NOTE N-6) |
| Licence / package facts | [ran] `git ls-tree --name-only d01813d` in the records worktree: `.github .gitignore README.md docs package-lock.json package.json src test tsf` (no LICENSE); `package.json` has `"private": true`, no `license`, no `engines` | Draft's licence paragraph (`SPEC.md:600`) is **correct**, and `d01813d` exists. It omits `"private": true` and the missing `engines` (NOTE N-5) |
| Node and npm | [ran] clean `PATH`: v22.24.0, 10.9.9 | Matches `SPEC.md:627` |
| Network namespace | [ran] `unshare -n sh -c 'ip link set lo up && ip -br addr'` printed `lo UNKNOWN 127.0.0.1/8 ::1/128` | Confirms the draft's "available by prior factory check" (`SPEC.md:631`); I did it as root with no repo code |
| `node_modules` | [ran] absent from my worktree | Matches "not proved installed in this worktree" (`SPEC.md:632`) |
| Browser | [ran] earlier today: none of chromium / chromium-browser / google-chrome / firefox / playwright found; no `~/.cache/ms-playwright` | Draft says "None required"; it does not say none is installed (NOTE N-7) |

I ran no tests, no `npm ci`, no server (nothing needed them), and no CI or `gh`.

## 2. Key item by item

### 2.0 Citations (consistency with sections 4-9)
**PASS.** [read] Section 10's "R-40-45", "R-15-20, R-46", "R-1-14, R-68-69", "R-21-39" and section 11's "R-3-8, R-14, R-68-69", "R-6", "R-23", "R-31", "R-36-38", "R-24", "R-47" all exist in section 6 and match their text (`SPEC.md:197-491`). D-13 "before routing, including HEAD/OPTIONS" matches D-13 as ruled. The D-1 warning text in section 6 (`SPEC.md:233, 239, 248`) is the reworded line, as D-1 now reads. `d01813d` is a real commit.

### 2.1 Section 10: outside services and background work
| Key item | Result | Evidence |
|---|---|---|
| Every outside service is "none", with evidence | **PASS** | "no external service: no database, remote API or identity provider (README.md:11; `src/server.js:3-41`)" (`SPEC.md:573`) |
| Webhooks, jobs, workers, email, notifications: none | **PASS** | `SPEC.md:575` |
| Services around the product (npm registry, GitHub CI, boundary/HTTPS) with what happens when down | **PASS**, thin | registry: "installation cannot be assumed to succeed; … do not switch registry or use credentials" (`:575`); CI "not run in this trial" (`:575`); boundary "If it is absent or down, outside readers cannot reliably reach the share endpoint" (`:573`). **Missing:** the host / process manager and the TLS certificate (renewal) as outside pieces (NOTE N-1) |
| The product's own API, all six routes, who calls, what it returns, failures | **PASS by reference** | Lists all six with their R-ranges and says bodies and status codes "are those in section 6" (`:577`). My key wanted a table; a pointer is acceptable because section 6 holds the criteria. **Missing** (NOTE N-2): that the format is JSON only, there is no versioning and no CORS, and that **a link reader's browser shows raw JSON, never an HTML page** (D-7). Grep of SPEC for "raw JSON", "browser", "CORS": no hit outside section 16 |
| No logging, analytics or error-tracking service | **PASS (implicit)** | Not stated in section 10; section 8.2 states the app's only output (`SPEC.md:557`). Cross-reference would help (NOTE N-2) |
| "A restart is not a background migration" | extra, correct | `:575` |

### 2.2 Section 11: quality
Section 11 is a table with a measurable result and method, or "not applicable, because". Per line:

| Quality | Key expected | Draft | Result |
|---|---|---|---|
| **Speed** | p95 ≤ 50 ms etc. [my numbers] | "**Not applicable as a release target**, because the input sets no latency target and deployment is unknown (D-18; A-5)" (`:583`) | **PASS, and the draft is right.** My key said a draft must choose a number and record it; D-18 records the choice "no target" with options and a reason, and rule 13 forbids passing my number off as the user's wish. The line is "not applicable, because ..." as the stage asks. See 3.1 |
| **Reliability** | availability N/A with reason; durability none; 0 stack leaks in fuzz; process stays up; concurrency; memory | "100% of the required suite passes, zero failed tests ... This is a test gate, not a production uptime percentage. Availability/SLO and recovery-time target: not applicable ... restart loses notes and links (A-4)" (`:584`) | **PASS on the measurable part, PARTIAL on content.** The number is "100% / zero failed" with a named method (`node --test`, clean environment, namespace). Availability/recovery: N/A with a reason: matches my key. **Missing** from the line (SHOULD FIX S-3): a stated durability figure (100% of notes and links lost on every restart, tested by R-32), the unbounded-memory limit with the one number the input does give (a note up to 102,400 bytes, R-51), and a concurrency check (two simultaneous `POST /notes/:id/share` give one token; K-17). Concurrency is absent from section 6 too (grep: no "concurrent/simultaneous/Promise.all") |
| **Security** | 0 of ≥ 8 deletes succeed; constant-time comparison reviewed, not timed; 256-bit token; no rate limit stated; HTTPS at boundary; headers; body limit; advisories dated; secrets; CSRF N/A; XSS | "one matching key header, zero successful deletes for each missing/wrong/repeated/unusable-key case and the exact 401 body/challenge (R-3-8, R-14, R-68-69; ...)"; "Review the chosen SHA-256 and `timingSafeEqual` comparison (R-6); it does not establish constant time for all surrounding code"; "32 random bytes / 43 base64url characters (D-6, R-23)"; "No rate limit or lockout is specified (D-17)"; advisory line (`:585`, `:591`) | **PASS on what it says; PARTIAL on coverage.** The delete matrix, the review-not-timing treatment, the token size and the dated advisory statement all match my key. **Missing** (SHOULD FIX S-2): transport (HTTPS at the boundary is the only protection of the key and token; say the factory cannot measure it, and give the operator's check), the 100kb/413 body limit, a "no secret in a log line or response" check, and "CSRF: not applicable, because there are no cookies and the key is a custom header" (also no CORS headers) |
| **Privacy** | what is held, where, how long, logs, erasure, revocation, law | Only: three headers on GET/HEAD/OPTIONS/wrong method/malformed path, and `{id,text,tags}` only (R-36-38, R-24); "directives and content limits, not proof that external copies or previews are erased" (`:586`) | **PARTIAL** (SHOULD FIX S-4). The two measurable items are correct and well-specified (including HEAD/OPTIONS, D-13). But privacy is more than the headers: the line omits that the product keeps note text only in memory with 0 bytes on disk and 0 copies to any outside service, that the app writes no request log (so no note text or key in its output), and the erasure route (delete with the key, or restart). All of that is in section 8; the quality line should say it with a method |
| **Accessibility** | N/A with reason; say a link reader sees raw JSON; later target WCAG 2.2 | "Not applicable to a UI conformance target, because the product input specifies an HTTP API and no screens or browser interface (section 5; A-2) ... this is not a WCAG claim" (`:587`) | **PASS.** Reason given. Adding "a link reader's browser shows raw JSON" and "if a page is ever built, target WCAG 2.2 (W3C Recommendation 12 December 2024 [fetched today: `www.w3.org/TR/WCAG22/`])" is NOTE N-4 |

Closing paragraph (`:589-591`): "does not specify a throughput, availability percentage, maximum recovery time, browser accessibility grade or number of users. None is a target inferred from this table." **PASS.** It is the honest way to say "not applicable" for the numbers the input lacks.

**Every quality line is a measurable result with a method, or "not applicable, because".** Result: **PASS.** The "100%" reliability line is a measurable number; speed and accessibility are N/A with reasons; no line is blank.

### 2.3 Section 12: constraints
| Key item | Result | Evidence |
|---|---|---|
| Existing stack and code: Node 22, ESM, Express 4.22.3, one dependency, no new dependency, `makeApp()` | **PASS** | `:595` |
| Node 22 EOL 2027-04-30 | **PASS** [fetched] | `:595` |
| Tests must set their own key (CI sets none); `makeApp()` must read the key per call; start-up warning needs a child process | **FAIL (not stated)**, SHOULD FIX S-5 | None of the three is in section 12 or 16. This is the constraint most likely to trip the Builder: `ci.yml` has no `env:` [read] and tests start several servers in one process |
| The repo's rules; protected files; docs the source of truth | **PASS** | `:596` ("Protected files ... change only as RULES §4 and D-11 permit"). Could add "this cycle changes none of them" (NOTE N-8) |
| Where it runs: unknown production; namespace baseline; listener on all interfaces | **PASS** | `:597`: "the production host, OS, proxy, TLS configuration and load are unknown"; listener has no host argument |
| CI runner and the node20 runtime of the two actions | **FAIL (not stated)**, SHOULD FIX S-6 | see section 1 |
| Law: no claim, user decides | **PASS** | `:598`. Says what to decide in section 16 step 5; says free-form notes may hold personal data |
| Licences: 68 locked packages 65 MIT / 2 ISC / 1 BSD-3; product licence unknown | **PASS** | `:600`; verified [ran] |
| Running cost: £0 to the factory, no price invented | **PASS** | `:601` ("No spending is authorized by this spec"). Could state "the factory's cost is nil; the product calls no paid service" (NOTE) |

### 2.4 Section 14: risks and limits
Key had K-1 to K-20. The draft has 10 rows.

| Key | Result |
|---|---|
| K-1 boundary absent | **PASS** (row 1) |
| **K-2 clear-text key and token (no HTTPS in the server)** | **FAIL, MUST FIX M-1.** Row 1's title and cell are about the boundary only. HTTPS appears in sections 10 and 16, but not in the risk table. A-5 was amended on purpose to add it ("both secrets travel in the request ... without HTTPS, anyone on the network path can read them") |
| K-3 data loss on restart; rotation wipes | **PASS** (rows 2 and 4) |
| K-4 weak/leaked key, no rate limit | **PASS** (row 2: "no rate limit, lockout or failed-attempt log ... rotation requires restart and destroys in-memory data"). **Missing** (NOTE N-9): the only sign that deletes are disabled is one line on standard error at start, and an unset key looks to a caller like any wrong key (401) |
| K-5 unbounded store | **PASS** (row 6). Add the 100kb per note × no cap → memory exhaustion → crash → everything lost (NOTE) |
| **K-6 any caller can publish any note or revoke any link** | **PARTIAL, SHOULD FIX S-7.** Row 1 mentions "anyone reaching share management can create/revoke links" only as a boundary failure. D-3's own "Risk of A" is "any caller who reaches the API can publish any note, or revoke any link", true **even with a perfect boundary**, and the panel was 2 to 1. It deserves its own row, with the owner "user (D-3 option B if you want it)" |
| K-7 link leakage, logs, previews | **PASS** (row 3) |
| **K-8 no expiry** | **FAIL, SHOULD FIX S-7** (same row or its own). A forgotten link lives until restart (D-6, LATER-8); it is stated in 7.3 and Later but not in the risk table |
| K-9 stack leak on old routes | **PASS** (row 5). It does not tell the operator that `NODE_ENV=production` hides it (OUT-5): NOTE |
| K-10 Node EOL | **PASS** for Node 22 (row 8); **the node20 actions are missing** (S-6) |
| K-11 dependencies | **PASS** (row 8: "the advisory query's zero result was dated"). I re-ran it today: still 0 |
| K-12 Express 5 exists | NOTE only; not needed |
| **K-13 weak existing tests** | NOTE N-10 (R-53 and the AND/OR blind spot are in section 6; a risk row is optional) |
| **K-14 CI is not a gate in this trial** | **FAIL, SHOULD FIX S-8.** The only place is section 10. A reader of section 14 would assume CI protects the build. Add: CI runs on pull requests only, none is opened, the workflow is never run here (RULES 1, 5.1), and CI sets no key |
| K-15 the factory cannot test the boundary | **PASS** (row 1, "Factory does not deploy or verify it") |
| K-16 sequential ids, `0x7` aliases | NOTE (in section 8) |
| K-17 concurrency | NOTE N-10 (also absent from section 6) |
| K-18 unreviewed decisions | **PARTIAL.** Ends "A-2, A-3 and A-5 are user calls not yet reviewed" (`:617`). A-4 and A-6 are also "Reviewed: not yet", plus D-3 (2 to 1), D-17 and D-18 (supervisor) (NOTE) |
| K-20 low items (`X-Powered-By`, no `nosniff`, ETag) | NOTE |
| **"Limits" half of the title** | **PARTIAL, SHOULD FIX S-9.** There is no plain list of what the product does not do. Section 7.3 has most of it (`SPEC.md:527`). The risk table mixes limits into rows. Add a short "Limits" list (or a pointer to 7.3 plus the missing ones: no edit, no search beyond tags, one process, English-only errors, plain HTTP) |
| Product licence unknown | **PASS**, extra (row 10); my key had no such row; it is correct |

### 2.5 Section 16: what the build needs
| Key item | Result | Evidence |
|---|---|---|
| Every need has a status | **PASS** | Each row states "Available here", "Named fake", "None required", "From the user/operator" or "From the supervisor". No row is blank |
| Node and npm available | **PASS** | `:627`; matches my [ran] |
| Test runner, loopback | **PASS** | `:628` |
| Browser for end-to-end tests | **PASS** | "None required by this API-only scope ... existing Node test runner and loopback HTTP calls stand in for a browser" (`:629`). Add "none is installed on this machine" (N-7) |
| Local services | **PASS** | "Database, external API, paid account, API key or webhook: none required" (`:635`). Add queue, mail, cache (NOTE) |
| Keys: test key a named fake; real key from the user | **PASS with a defect** | `:633`. **SHOULD FIX S-10:** the draft writes `tsf-local-3-02-astra` and `/root/work/tsf-wt/home/3-02-astra` (`:630, :633`). Those are Astra's worktree, not a property of the product. RULES 5.2 says `tsf-local-<worktree name>` and `/root/work/tsf-wt/home/<worktree name>`. A specification that outlives this agent must say `<worktree name>` |
| Assets, data | **PASS** | `:636, :636` ("None required"; "synthetic local strings ... no personal records") |
| Hosting, domain, TLS, a place to run | **PARTIAL, SHOULD FIX S-11** | The row says "Public address, TLS certificate and access boundary". It omits **a host and a process manager** (the base need) and the restart policy. Step 2 also omits both |
| Licence | **PASS** | `:638` |
| Environment/example file | NOTE | Say "none exists, none needed (RULES rule 5); a new one would be protected" |
| CI needs no secret and no key | NOTE | Say so once; it is also the reason tests set their own key (S-5) |
| Docs to change (README, product.md) | NOTE | Add one row: "available: in the repo; changed by a ticket after the gate (D-11, R-54, R-55)" |
| "Test fakes prove edge cases, not token entropy" (`:636`) | **PASS** and good. Implies the token source may need to be injectable for the collision test (R-31); that is a design choice for the tech plan, not for this section |
| Steps only the user can do | **PASS**, six steps (`:643-649`) | Review A-2/A-3/A-5; boundary and HTTPS; real key (D-17 guidance "at least 32 characters", D-16 character rule: matches D-16/D-17 exactly); rollout and data loss; legal and logs; licence and Node. **Missing** (S-11): choose the host and restart policy; the optional `NODE_ENV=production` (OUT-5); the outside-in check (`GET /notes` refused from outside, `GET /share/<token>` answers 200 with the three headers). Step 2 says "verify" but gives no check. Step 6 mixes the licence, Node and the merge: split the merge/deploy sentence |

## 3. Where the draft and my key differ, and who was right

### 3.1 Speed, reliability, privacy: **the draft is right**
My key asked for chosen numbers (p95 ≤ 50 ms, heap ≤ 100 MB, 0 stacks in a 20-path fuzz, ...) recorded as assumptions. The draft instead asked and got **D-18**: no speed target, because the input sets none, the deployment is unknown and the three changes add one hash, one comparison and one map lookup. Rule 13 (never present an invention as the user's wish) and the user's own instruction that "the specification will decide the details I have not" are both met by D-18's recorded choice and its option B ("Choose B if speed matters to you"). A bare number in the spec would have been a proposal wearing the spec's authority. **My key's speed numbers are withdrawn as a requirement.** What I would still keep, as a NOTE, is a plain "informational" bound the build can report (start-up under a few seconds), which D-18 already allows ("the build may report the timings it observes, for information only").

The reliability line's "100% / zero failed tests" is a legitimate measurable gate, not an invented SLO, as the draft itself says.

### 3.2 Facts my key got slightly differently
- I said the draft must state "0 known advisories" as a dated measurement. The draft says it is **not established** and gives the dated source; that is the safer claim, and I have now re-run it (1).
- I expected Node's HTTP timeouts as a security row. I could not verify them; the draft rightly omits them.

## 4. Defects

### MUST FIX
**M-1. Section 14 does not list clear-text transport as a risk.** *Place:* `SPEC.md:608` (row "Boundary absent or wrong") and the table as a whole. *Why:* A-5 states that the server speaks plain HTTP (`src/server.js:41`), and "both secrets travel in the request, the key in a header and the token in the path"; without HTTPS "anyone on the network path can read them". The risk is only mentioned in sections 10 and 16. *Exact fix:* add a row after row 1:
`| No HTTPS in the app | The app speaks plain HTTP (src/server.js:41). The workspace key travels in a header on delete and the share token travels in the path. Without HTTPS at the boundary, anyone on the network path can read both (A-5). | User/operator terminates HTTPS and checks it from outside (section 16, step 2). The factory neither builds nor tests it (OUT-4, RULES rule 3). |`

### SHOULD FIX
**S-1. Section 10 should state the format and the browser view.** *Place:* `SPEC.md:577`. *Fix:* add: "Requests and responses are JSON only. There is no API versioning, no CORS header, no pagination and no rate limit. A link reader who opens `/share/<token>` in a browser sees the JSON text of the note, not a web page (D-7). The app writes no request log and sends nothing to any logging or analytics service (section 8.2)."

**S-2. Section 11, Security: add four measurable lines.** *Place:* `SPEC.md:585`. *Fix:*
- *Transport:* "HTTPS is the operator's boundary, not the app's (A-5). Not measurable by the factory (RULES rule 3). The operator's check: from outside, `GET /notes` is refused, `GET /share/<token>` answers 200 with the three headers, and plain HTTP does not serve the key or a token."
- *Body size:* "A JSON body of 102,400 bytes is accepted and 102,401 gives 413 (R-51; RESEARCH O-B10)."
- *Secrets:* "No response and no log line the app writes holds the workspace key. The only warning line is the fixed D-1 text (R-10). Checked by a test that captures the child process's standard error, and by the pre-commit secret search (RULES rule 8)."
- *CSRF and CORS:* "Not applicable, because there are no cookies or sessions and the key is a custom header; no CORS header is sent."

**S-3. Section 11, Reliability: state durability and limits.** *Place:* `SPEC.md:584`. *Fix:* append: "Durability: 100% of notes and links are lost on every restart; tested by R-32 and R-47. Size: one note is limited to 102,400 bytes (R-51) and the number of notes has no limit (A-3, LATER-5), so memory use is unbounded and the operator, not the app, sets any ceiling. Two simultaneous `POST /notes/:id/share` for one note give one token; this holds only while the handler has no `await` between the check and the insert (D-5, R-27); add it to R-27's criteria or to the tech plan."

**S-4. Section 11, Privacy: add the measurable retention facts.** *Place:* `SPEC.md:586`. *Fix:* append: "The app keeps note text and tags in process memory only; it writes 0 bytes to disk and sends 0 bytes to any outside service (README.md:11; A-4). It writes no request log: the only output is the listen line, the D-1 warning and unhandled error stacks (section 8.2). Erasure is a delete with the key, or a restart (section 8.4). Measured by a test that captures the child process's output and asserts that no note text, key or token appears, and by reading `src/server.js` for any file or network call. The operator's proxy logs, browser history and link previews are outside the app and not measured."

**S-5. Section 12: state the test-environment constraint.** *Place:* `SPEC.md:595`. *Fix:* append: "CI sets no `WORKSPACE_KEY` (`.github/workflows/ci.yml` has no `env:`), so every test that needs a key sets its own throwaway value and CI needs no secret. Tests start several servers in one process, so the key is read for each `makeApp()` call, not once when the module loads. The start-up warning (R-10) can only be tested by starting `node src/server.js` as a child process, inside the namespace (RULES 5.1). `package.json` has no `engines` field, so no file enforces the Node version." (The last sentence is a fact; changing `package.json` is a protected-file ticket and is not proposed.)

**S-6. Section 12 and 14: the CI actions run on Node 20, which has ended.** *Place:* `SPEC.md:595` and row 8 of section 14 (`:615`). *Fix:* append to row 8: "Both CI actions, `actions/checkout@v4` and `actions/setup-node@v4`, declare `using: node20`, and Node 20 reached end of life on 2026-04-30 (fetched 2026-12-11 from their `action.yml` files and the Node release schedule). GitHub's own schedule for retiring node20 actions was not established. Changing CI is a protected-file ticket (RULES rule 16), not part of this cycle." Also name the runner in section 12: "CI runs on `ubuntu-latest`, Ubuntu 26.04 today (fetched from the runner-images README), and is not run in this trial."

**S-7. Section 14: add the sharing risks that D-3 and D-6 name.** *Place:* after row 3 (`SPEC.md:609`). *Fix:* add two rows:
`| Any caller can publish any note or revoke any link | Creating and revoking links need no key (D-3 option A, chosen by the panel 2 to 1). Even with a perfect boundary, anyone who reaches the API can share any note, or revoke any link. The app records nothing about who did it and tells nobody (D-17). | User chooses D-3 option B (key required) if sharing should belong to the key holder only. |`
`| A link never expires | A link works until it is revoked, its note is deleted or the server restarts (D-6, LATER-8). A forgotten link stays live. | User/operator revokes links that are no longer wanted; expiry is Later (R-66). |`

**S-8. Section 14: CI is not a gate in this trial.** *Place:* new row after row 8. *Fix:* `| CI does not check this cycle | The workflow runs on pull requests only; none is opened (RULES 1), and it is never run locally (RULES 5.1). It also sets no key. The only checks are the factory's own runs of node --test in the namespace. | Supervisor; user before any merge. |`

**S-9. Section 14: add a "Limits" list.** *Place:* after the table (`SPEC.md:617`). *Fix:* "**Limits** (what the product does not do, as built this cycle): one workspace per server process; no accounts or sign-in; nothing is kept after a restart, and there is no backup or export; no edit of a note and no search beyond tags; no paging, no cap on notes; a note up to 102,400 bytes; one live link per note, no expiry, no revoking by token; JSON only, English error strings, plain HTTP; no rate limit, lockout or audit trail (section 7.3; D-17)."

**S-10. Section 16: replace one agent's worktree name with the rule.** *Place:* `SPEC.md:630` and `:633`. *Fix:* "`HOME` is `/root/work/tsf-wt/home/<worktree name>`, made empty for that worktree, with `tmp/` and `npmrc-global-empty` (RULES 5.2)." and "`WORKSPACE_KEY` for runs: the named fake `tsf-local-<worktree name>` (RULES 5.2)." Drop "supplied by the run brief" and "Astra" from the specification text; it is a record of one agent, not of the product.

**S-11. Section 16: add the base need and two steps.** *Place:* the table row at `SPEC.md:637` and steps at `:644-645`. *Fix:* add to the row: "A host to run one Node 22 process, and a process manager with a restart policy (a restart empties the store)." In the steps, add: "**Choose where it runs.** One host, one process, `PORT` set; Node 22 available; the notes live in its memory (A-4)." and "**Check from outside.** From a machine outside the boundary, `GET /notes` must be refused, `GET /share/<token>` for a test note must answer 200 with `Cache-Control: no-store`, `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex`, and plain HTTP must not serve the key or a token." and "**Optional:** set `NODE_ENV=production` to stop stack traces on the old routes (OUT-5)." (None of these is built or run by the factory.)

### NOTES
- **N-1.** Section 10: name the host/process manager and the TLS certificate as outside pieces, with "if it is down or the certificate expires, readers get a browser warning or no answer".
- **N-2.** Section 10: point to section 8.2 for "no logging service".
- **N-3.** Section 12: say that 4.22.3 is the newest 4.x (fetched) and that Express 5.3.0 exists but is out of scope (OUT-8).
- **N-4.** Section 11, Accessibility: add "a link reader sees raw JSON" and "if a page is later built, the target is WCAG 2.2 (W3C Recommendation, 12 December 2024, fetched 2026-12-11)".
- **N-5.** Section 12, Licences: add `"private": true` and the missing `engines` and `license` fields.
- **N-6.** Section 12: name `ubuntu-latest` (S-6).
- **N-7.** Section 16, Browser: add "no browser is installed on this machine (checked 2026-12-11: no chromium, google-chrome, firefox or playwright)".
- **N-8.** Section 12: say this cycle changes no protected file; tests go under `test/` and need no `package.json` change (RESEARCH O-B14).
- **N-9.** Section 14: add "the only sign that deletes are disabled is one line on standard error at start; a caller sees the same 401 as for a wrong key".
- **N-10.** Section 14: optional rows for weak existing tests (R-53; D-15 pins status 500), ids that `Number()` reads in several spellings (`0x7`, DRIFT B11; R-13) and the `X-Powered-By` header (R-52). Also, section 14's last line could name A-4, A-6, D-3 (2 to 1), D-17 and D-18 as not reviewed by the user.

## 5. The three global checks the task asked for
1. **Every quality line is a measurable number with its method, or "not applicable, because": PASS.** Speed N/A (D-18); reliability 100% suite, availability N/A; security counts and a review; privacy header values and field set; accessibility N/A. Coverage is thin (S-2 to S-4), but nothing is a bare adjective.
2. **No proposal presented as the user's wish: PASS.** The draft repeatedly marks A-2, A-3, A-5 as "the user's call, not yet reviewed" and states "Risk acceptance is not inferred from drafting this table" (`SPEC.md:617`). D-17's "at least 32 characters" is shown as "guidance, not an enforced minimum" (`:645`). One wording to watch: section 11's first paragraph says "Both Must and Should in section 6 are required this cycle" (`:581`). That is the draft's reading of the priorities, defined in section 6's own Priority paragraph, not the user's word; I found no user quote for it (NOTE, no fix needed beyond "as section 6 defines them").
3. **Every build need has a status: PASS** (2.5), with the S-10 and S-11 wording fixes.

## 6. What I did and did not verify
- **Ran today:** `git ls-tree`/`git show` in the records worktree (licence, `package.json`); `node --version`, `npm --version`; the namespace probe; `ls node_modules`. **Fetched today:** Node `schedule.json`; npm `express` document; both `action.yml` files; the runner-images README; the W3C WCAG 2.2 page title and status line; the GitHub Advisory Database REST batch (68 packages, 0; control, 6).
- **Read, not re-run:** RESEARCH facts about stack leaks, header trimming, the 100kb limit, the 1000-parameter cut; the baseline test result; all of section 6's criteria (I confirmed each cited R-number exists and says what the draft says, but did not run any test).
- **Not verified:** GitHub's node20-action retirement schedule; GitHub Actions minute allowances; Node's default HTTP timeouts; any number in my own key's speed or memory targets (never measured; now withdrawn as requirements, 3.1).
