# S1 check — DRIFT.md against the Opus audit (Opus)

Run 1, stage S1, checker. Written 2026-12-10.

Tags: **[read]** = I read the file text at the line given. **[ran]** = I ran it and saw the output. **[reasoned]** = my inference.

## 0. Inputs and provenance

- **Checked:** `tsf/spec/DRIFT.md` (170 lines) at records `61ca355c4b3e57c9d6b1a9bbbc6f8920f61f3229`.
  - It is byte-identical to `tsf/spec/DRIFT.md` in Astra's commit `ed120c434fbe6fd8b02462178ba12ff616aa40a3` (`diff` empty) **[ran]**.
  - `ed120c4` is not an ancestor of `61ca355`. The supervisor carried the file over, and the content matches **[ran]**.
- **Answer key:** my audit `tsf/checks/S1/opus/audit.md`, commit `b3132da22ccdef6bc3318c2274edb8a1f00523f2`.
  - Committed 2026-12-10 22:28:31 +0000, before Astra's merge commit (22:32:08) and before I read DRIFT.md **[ran: git log]**.
  - The copy in records `61ca355` is identical to `b3132da` **[ran]**.
- **Astra's audit:** `2338c12591e4c752999d98d20db872894f233f6a` exists. Its `tsf/checks/S1/astra/audit.md` blob equals the one in records **[ran: rev-parse only]**. **Not read**, as the brief requires. Nothing else under `tsf/checks/` was read except my own files.
- **Rules:** `tsf/RULES.md` at `61ca355`. The only change since `941d037` is the §5.3 `PATH` now reading `/usr/bin:/bin:/usr/sbin` **[ran: git diff]**.

## 0.1 What I ran to settle facts

All of this ran in the clean environment of RULES §5.2 (`env -i`, `HOME=/root/work/tsf-wt/home/1-01-opus`, `PATH=/usr/bin:/bin:/usr/sbin`, `LANG=C.UTF-8`, `TMPDIR=<HOME>/tmp`, the §3 git variables, the three `npm_config_*` values). The tests and the server ran inside `unshare -n` with loopback up, from the worktree top.
- No new install was run: the S1 `node_modules/` from my vetted install was reused.
- Before running, the product-only diff against `6483897` exited 0, and `git status --short` was empty before and after **[ran]**.
- `node --test` → `ok 1 - create and list notes`, `ok 2 - tag filter returns tagged notes`, `ok 3 - delete removes a note`, `# tests 3`, `# pass 3`, `# fail 0` **[ran]**. The exit status shown was the `grep` filter's; the output shows 0 fail.
- `PORT=4101 node src/server.js`, a fresh process per phase, probed by a throwaway `check.mjs` in my scratchpad, not committed **[ran]**.

**Reproduction of A:P** (DRIFT.md:8 describes it):

| Step | Request | Result |
|---|---|---|
| AP1 | POST `[a]` | `201 {"id":1,"text":"one","tags":["a"]}` |
| AP2 | POST `[a,b]` | `201 {"id":2,…,"tags":["a","b"]}` |
| AP3 | GET ids | `[2,1]` |
| AP4 | GET `?tags=a,b` | ids `[2,1]`, both notes |
| AP5 | DELETE `/notes/1`, no key | `204` |
| AP6 | GET ids | `[2]` |
| AP7–AP9 | the three share routes | `404`, `404`, `404` |

**Reproduction of M:P:**

| Step | Request | Result |
|---|---|---|
| MP1 | POST `short` | `201 {"id":1,"text":"short","tags":[]}` |
| MP2 | POST 200 000 chars | `413` |
| MP3 | GET | `[{"id":1,"text":"short","tags":[]}]` |

**Restart check:**

| Step | Request | Result |
|---|---|---|
| RS1 | after a kill and restart, POST | `201 {"id":1,…}` |

RS1 shows that ids **are** reused across a restart, which settles B9 below.

## 1. PASS or FAIL per item of my audit

PASS means the item is carried into DRIFT.md with the same verdict, a correct locator and the evidence. FAIL means something is missing, wrong or unrecorded, and is followed by a defect id from §3.

| Opus item | DRIFT.md row | Result | Note |
|---|---|---|---|
| R1 title | M00 (`:18`) | PASS | Verdict not checked, same. The evidence label `O:R1` clashes with DRIFT.md:8's own definition of `O:R1` (see S-3). |
| R2 "A tiny notes SaaS." | M02 (`:20`) | PASS | Not checked, same. |
| R3 source of truth | M01 (`:19`) | PASS | Not checked, same. The evidence "RAN M:T, M:P" has no bearing on a policy line (N-1). |
| R4 `npm ci` | M03 (`:21`) | PASS | AGREE, vetted form only, same. |
| R5 `npm start` / PORT default 3000 | M04 (`:22`) | PASS | AGREE. 3000 not run, same. |
| R6 `npm test` | M05 (`:23`) | PASS | AGREE. "direct `node --test` ran, not `npm test`" is true of my run. |
| R7 in-memory, resets on restart | M06 (`:24`) | PASS | AGREE. Added lines `:15,20,32` are correct **[read]**. A:P as DRIFT.md:8 describes it contains no restart, so the restart evidence is O:R1 alone (N-2). |
| R8 no external services | M07 (`:25`) | PASS | AGREE, with an extra qualifier on dependency internals. Fair. |
| R9 "no secrets." | M08 (`:26`) | PASS | AGREE plus the conflict with product.md:8, carried. Locator imprecise (N-3). |
| D1 one workspace | D01 (`:27`) | PASS | AGREE. "one array per makeApp" is more precise than my "per process" and correct (`src/server.js:3,6`; each test calls `makeApp()`) **[read]**. |
| D2 "short notes" | D02 (`:28`) | PASS | Not checked, same. M:P reproduced **[ran]**. |
| D3 F1 heading | D03 (`:29`) | PASS | AGREE, qualified by D06. |
| D4 POST returns `{id,text,tags}` | D04 (`:30`) | PASS | AGREE. The test gap (no id or text assertion) is carried. |
| D5 newest first | D05 (`:31`) | PASS | AGREE. Order untested, carried. AP3 `[2,1]` confirms A:P **[ran]**. |
| D6 DELETE removes | D06a (`:32`) | PASS | AGREE. Test range written `:41–49`; the test is `:41–50` (N-4). |
| D7 X-Workspace-Key → 401 | D06 (`:33`) | PASS on verdict, locator, evidence. **FAIL on carried direction** | DOCUMENTED, NOT BUILT, same. Probes D1/D2/D3 carried. My direction "`test/notes.test.js:41-50` must change too … a ticket must name it … not read as weakening a test (rule 14)" is not in D06. DRIFT.md:72 says only that the test encodes the contrary behaviour (S-1). Also dropped: README cannot change before the gate (rule 15), and RULES §5.2's reserved throwaway key (N-5). |
| D8 F2 heading | D07 (`:34`) | PASS | AGREE, qualified by D08. |
| D9 tags lowercased | D07a (`:35`) | PASS | AGREE. |
| D10 AND vs OR | D08 (`:36`) | **FAIL (a fact)** | BUILT DIFFERENTLY, same, with the same locators and T1 evidence. But D08 states "Both source comment and commit call OR deliberate." The source comment is `// NOTE: matches notes carrying ANY wanted tag` (`src/server.js:23`) **[read]**. It describes OR and does not call it deliberate. Only the commit message says "Deliberate" (S-2). |
| D11 F3 heading, planned | D09 (`:37`) | PASS | AGREE. S1–S3 and AP7–AP9 are all 404 **[ran]**. |
| D12 POST share | D10 (`:38`) | PASS | DOCUMENTED, NOT BUILT (planned). |
| D13 GET share | D11 (`:39`) | PASS | Same. The "no other routes exposed" against open GET /notes uncertainty is carried. |
| D14 DELETE share | D12 (`:40`) | PASS | Same. |
| C1 commit subject | C01 (`:41`) | **FAIL (unrecorded difference); DRIFT.md's verdict is the better one** | My key said AGREE (with README:3). C01 says not checked, because neither SaaS nor authority is product behaviour. That is consistent with M01/M02 and with my own R2/R3. My AGREE compared a document with a document, not with code, so **my key was wrong here**. The defect is that DRIFT.md:12 says "Two classifications differed" and lists only M01 and D02. This third difference (O:C1 AGREE → C01 not checked) is not recorded (S-4). |
| C2 "Deliberate state…" | C02 (`:42`) | PASS | Not checked, same. |
| C3 F1 drift description | C03 (`:43`) | PASS | AGREE, same. |
| C4 F2 drift description | C04 (`:44`) | PASS | AGREE, same. |
| C5 F3 description | C05 (`:45`) | PASS | AGREE, same. |
| B1 POST 201 | B01 (`:51`) | PASS | |
| B2 text validation, untrimmed | B02 (`:52`) | PASS | "untrimmed READ only" is honest. |
| B3 non-JSON → 400 | B03 (`:53`) | PASS | |
| B4 malformed JSON → HTML 400 | B04 (`:54`) | PASS | |
| B5 500 with paths, ids consumed | B05 (`:55`) | PASS | The environment qualifier (unset `NODE_ENV`) is a fair narrowing. |
| B6 String coercion, duplicates | B06 (`:56`) | PASS | |
| B7 413 at 200 000 chars | B07 (`:57`) | PASS | "100kb" recalled, correctly not treated as verified. |
| B8 extra fields ignored | B08 (`:58`) | PASS | |
| B9 ids sequential, "never reused" | B09 (`:59`) | PASS, **and my key was wrong** | B09 limits "not reused" to the process. RS1 shows id 1 is handed out again after a restart **[ran]**, so my "never reused" was too broad, and B09 is right. |
| B10 tag query edge cases | B10 (`:60`) | PASS | |
| B11 DELETE codes, `0x7` | B11 (`:61`) | PASS | Probe labels `O:D3–D5` are ambiguous (S-3). |
| B12 no single-note routes | B12 (`:62`) | PASS | |
| B13 X-Powered-By | B13 (`:63`) | PASS | |
| B14 no authentication | B14 (`:64`) | PASS | |
| B15 all interfaces | B15 (`:65`) | PASS | |
| B16 start log | B16 (`:66`) | PASS | |
| B17 whole store, unpaged | B17 (`:67`) | PASS | |
| B18 makeApp, argv guard | B18 (`:68`) | PASS | |

Totals over 46 items: **43 PASS, 3 FAIL** (D7's direction, D10's fact, C1's unrecorded difference). Of the three, the C1 difference resolves in DRIFT.md's favour. One PASS (B9) also corrects my key.

Findings from my audit's §3 that are not row items and were not carried:
- **The history finding.** "`git log --name-status 6483897` shows a single commit that **added** all eight product files at once … There is no history to show which came first." The brief asked to look hardest where a document changed after its code. DRIFT.md never says this was examined (S-5).
- **Money and sign-in.** I wrote: "neither document nor the code mentions payment, accounts or sign-in **[read]**". DRIFT.md:170 lists "billing, sign-in implementation" under NOT CHECKED. That reads as if the absence was not examined, though it was (N-6).

## 2. Rows from Astra, checked on the code

- **No merged row comes from Astra alone.** Every merged row (M00–M08, D01–D12 with D06a and D07a, C01–C05, B01–B18) has an O source in the mapping at DRIFT.md:136-166, and every Astra row 1–23 maps into one of them (`:110-134`) **[read]**. Astra's contributions are therefore the A:P, M:T and M:P evidence and the qualifiers and line references Astra added. I checked those on the code.
- **A:P** (`:8`), as cited in M04, M06, D04, D05, D06a, D06, D08, D09–D12, C03–C05, B01, B09, B11, B14, B17: **correct.** My reproduction AP1–AP9 gives exactly the results DRIFT.md attributes to it:
  - D05 "IDs 2,1";
  - D08 "returned [a] and [a,b]", which shows OR because AND would return only id 2;
  - D06 "missing key -> 204 and removed";
  - share routes 404 **[ran]**.
- **M:T** (`:8`): **correct.** 3 pass, 0 fail, reproduced **[ran]**.
- **M:P** (`:8`), as cited in D01, D02, D04, D07a, B07: **correct.** MP1–MP3 reproduced exactly **[ran]**.
- **Line references Astra added or changed**, all checked against `src/server.js` and `test/notes.test.js` **[read]**. Correct:
  - M04 "tests :5–9 use port 0" (`:6` `listen(0)`).
  - M06 `:15` `notes.push`, `:20` `[...notes].reverse()`, `:32` `notes.splice`.
  - D01 "one array per makeApp".
  - D02 `:5,11–14`.
  - B03 `:5,10–12`.
  - B02 `:10–14`.
  - The tests section `:72`: create test `:12–24` does not assert ordering, id or text, or the omitted-tag default; the tag test checks only `?tags=work`; the delete test sends no key, asserts 204 and does not list afterwards.
  - **Imprecise** (N-3, N-4): M08 "`:39–41` reads PORT only" (`:39` reads `process.argv[1]`; only `:40` reads `PORT`); D06a test `:41–49` (is `:41–50`); D08/B10 test `:26–38` (is `:26–39`).
- **Coverage table** (`:74-106`): checked line by line against `README.md` (11 lines) and `docs/product.md` (17 lines) **[read]**. The four commit-body lines are quoted exactly as `git log -1 --format=%B 6483897` prints them **[ran in S1]**. **Correct.**
- **Classification resolutions** (`:12`):
  - M01: the merged verdict is not checked, so the A:2 AGREE was dropped.
  - D02: not checked, keeping the M:P evidence.
  - Both are sound on the code.
  - Whether A:2 and A:8 say what `:12` claims, I cannot check without reading Astra's audit. **Not checked.**
- **Astra-only qualifiers** that add correct precision:
  - D06 "valid-key behavior untested" (but see N-7);
  - B05 "no general production-mode claim";
  - B09 "limited to the process" (confirmed by RS1);
  - B15 "namespace isolation is a run condition, not an app access-control rule".
- Overreach in Astra's added text: D08 "clients may rely on it" is speculative without a client in the repo (N-8). Otherwise none found.

## 3. Defects

**SHOULD FIX**

- **S-1: D06 (`DRIFT.md:33`) drops the test consequence of closing the gap.**
  - **Exact fix:** append to D06's "Direction/uncertainty": "Closing it toward docs/ also changes `test/notes.test.js:41-50`, which asserts 204 with no key. That is a test change a ticket must name, not a weakening (RULES rule 14)."
- **S-2: D08 (`DRIFT.md:36`) misstates the source comment.**
  - **Exact fix:** replace "Both source comment and commit call OR deliberate" with "The source comment (`src/server.js:23`, `// NOTE: matches notes carrying ANY wanted tag`) documents OR. The commit message calls the fixture state deliberate."
- **S-3: probe labels clash with row labels.**
  - DRIFT.md:8 defines "O:R1 means its restart probe, distinct from its document row R1". But M00 (`:18`) writes "READ O:R1" for the document row.
  - `O:D1`, `O:D2`, `O:D3–D5` are used for my delete probes (C03 `:43`, D06 `:33`, B11 `:61`). `O:D1` … `O:D14` are also my document rows (mapping `:147-160`).
  - **The ambiguity starts in my audit**, which named probes D1–D6 and R1 with the same letters as rows. DRIFT.md:8 tried to fix this but applied it inconsistently.
  - **Exact fix:** in DRIFT.md:8 define "O probe ids are written `O:probe:<id>` (e.g. `O:probe:D1`, `O:probe:R1`); bare `O:<id>` is an O row". Then rewrite:
    - M06 `O:R1 restart` → `O:probe:R1`;
    - D06a `O:D1/D3` → `O:probe:D1/D3`;
    - D06 `O:D1 … O:D2 … O:D3` → `O:probe:D1 … O:probe:D2 … O:probe:D3`;
    - C03 `O:D1,D2` → `O:probe:D1,D2`;
    - B09 `O:L1,D6` → `O:probe:L1,D6`;
    - B11 `O:D3–D5` → `O:probe:D3–D5`.
- **S-4: an unrecorded classification difference.**
  - DRIFT.md:12 says "Two classifications differed". There were three: O:C1 said AGREE and C01 says not checked.
  - **Exact fix:** add to `:12`: "For the commit subject O:C1 said AGREE (with README:3); **C01** records not checked, because SaaS and authority are not product behaviour, consistent with M01 and M02."
- **S-5: the "document changed after code" check is absent.**
  - **Exact fix:** add to "Scope and evidence": "History: `git log --name-status 6483897` shows one commit adding all eight product files together. No history orders the documents against the code. The only evidence of intent is the commit message (C02–C05). **RAN** O §3."

**NOTE**

- **N-1:** M01 (`:19`) cites "RAN M:T, M:P". Neither bears on a policy statement. Fix: drop "RAN M:T, M:P" from M01.
- **N-2:** M06 (`:24`) cites A:P for "observed restart". A:P as described at `:8` includes no restart. Fix: "RAN O:probe:R1 restart -> `[]`. A:P shows in-memory behaviour only."
- **N-3:** M08 (`:26`) "Code src/server.js:39–41 reads PORT only". Fix: "src/server.js:40 reads `PORT` only (`:39` reads `process.argv[1]`)".
- **N-4:** line ranges of tests. Fix: D06a `:41–49` → `:41–50`; D08 and B10 `:26–38` → `:26–39`.
- **N-5:** D06 omits two facts from O §3. Fix: add "README.md cannot change before the gate (RULES rule 15)" and "RULES §5.2 already reserves a throwaway `WORKSPACE_KEY` for when a ticket implements it".
- **N-6:** DRIFT.md:170 lists "billing, sign-in implementation" as NOT CHECKED. Fix: move to READ: "no statement or code about payment, accounts or sign-in exists in the slice (O §3)". Keep "deployed systems" under NOT CHECKED.
- **N-7:** D06 "valid-key behavior untested" implies a test could be run. Fix: "No valid-key behaviour exists to test: the code reads no key (`src/server.js:29–33`, `:40`)."
- **N-8:** D08 "clients may rely on it". Fix: "no client exists in the repo; an outside client relying on OR would see fewer notes".
- **N-9:** row order. D06a (line-8 first clause) precedes D06, and D07a follows D07. The ids are stable and mapped, so this is cosmetic. No fix required.
- **N-10:** DRIFT.md:1-2 "What this run is for / _To be written by the supervisor._" is a placeholder, presumably the supervisor's, not Astra's. Fill it before the spec is frozen.

**MUST FIX:** none. No verdict in DRIFT.md is wrong on the code. Every row of my audit is present. S-2 is a wrong fact in a direction note, not in a verdict.

## What I checked and what I did not

**Checked:**
- DRIFT.md whole, line by line, against my audit `b3132da` [read].
- The code and tests for every locator DRIFT.md cites [read].
- `node --test`, Astra's A:P reproduced from its description, the merge's M:P, and a restart id check, all in the clean environment and namespace [ran].
- Provenance of DRIFT.md, of my audit copy and of Astra's audit blob, by hash, without reading Astra's audit [ran].
- The RULES.md diff [ran].

**Not checked:**
- Astra's audit content, including whether A:1–A:23 say what DRIFT.md attributes to them, especially A:2 and A:8 at `:12`. I was barred from reading it.
- The `tsf/checks/S1/s1check/` key (barred).
- Astra's own runs (I reproduced their described inputs; I did not see their logs).
- Default port 3000, the exact body-size limit, concurrency: same as my audit.
- No outside facts were needed or fetched.
