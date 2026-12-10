# S1 final delta check — DRIFT.md at records 961ea06 (Opus)

Run 1, stage S1, checker. Written 2026-12-10.

Tags: **[read]** = I read the text at the location given. **[ran]** = I ran it and saw the output. Line numbers `:n` refer to `tsf/spec/DRIFT.md` at records `961ea06d7509a8ba024be0ad9fa0a58ddb434ef8` (192 lines) unless another file is named.

## 0. What I compared

- **The full diff.** `git diff --word-diff=plain 4b67826 961ea06 -- tsf/spec/DRIFT.md` **[ran]**. Changed hunks:
  - lines 1–5 → 1–27 (title and "What this run is for");
  - D06, D07, C04 (old 30–41 region);
  - B05, B06, B10 (old 52–63 region);
  - "The tests" (old 69–75 region).
  - Nothing else in the file changed **[ran]**.
- **Provenance.**
  - Astra's `c6d54cc8a701b85151fbcdbf8b27f5973938d23e` has parent `b1bb922` and changes only DRIFT.md, 7 lines each way **[ran]**.
  - `git diff c6d54cc 961ea06 -- tsf/spec/DRIFT.md` is exactly the new title plus the "What this run is for" section (+23/−1) **[ran]**.
  - So part (a) is Astra's commit unchanged, and part (b) is the supervisor's addition on top.
- **Product files.** The product-only diff `6483897..961ea06` exited 0 **[ran]**.
- **Read for part (b)'s citation only:** `tsf/ASSUMPTIONS.md` at `961ea06` (31 lines; it is outside `tsf/checks/`) **[read]**. Under `tsf/checks/`, only my own files were read.
- **Not read** (barred): `tsf/checks/S1/s1check/check.md`. I confirmed only that it exists (`git cat-file -e`) **[ran]**.
- **Nothing was run against the product.** No code changed, and no changed fact needed a new probe: the facts that changed in (a) are the ones I probed in the previous delta (E1, Q1–Q5).

## 1. Part (a): Astra's fix round 2

| Item | Where | Result | Evidence |
|---|---|---|---|
| X-1 header-name case | D06 `:55` | PASS | "header-name case," removed. "whether the key value is compared case-sensitively," added after "a repeated or blank header", as I wrote it. |
| X-2 `?tags[x]=1` | B10 `:82` | PASS | "?tags[x]=1 is read as the object {x:"1"} and stringified to [object object], so it matches only a note carrying that literal tag (none unless one is created); RAN by Opus in the S1 delta check." Matches my probes Q4, E4 and Q5 (delta.md §2). |
| X-3 test ranges | D07 `:56`, C04 `:66` | PASS | C04 `:26–39`. D07 now reads `tests :12–24,26–39`. The `26–39` part is my fix. Changing `:14–21` to `:12–24` was not in my fix, but it is correct: the create test spans `test/notes.test.js:12–24` **[read]** (Y-5). |
| X-4 probe500 label | B05 `:77` | PASS | "O:probe:P8–O:probe:P10 and Opus's probe500.mjs script". Same meaning as my fix. |
| X-5 C04 sentence | C04 `:66` | PASS | "The message names this drift accurately; it is silent on the test that cannot tell AND from OR (test/notes.test.js:26–39) and on every B row." The M08 reference stays only in C03. |
| D06 last sentence | D06 `:55` | PASS | "that is a change to an existing assertion that a ticket must name (RULES §2 rule 14); whether it needs a ruling is for the specification." Rule 14 is in RULES §2 **[read]**. Leaving the ruling question to the specification decides nothing here. |
| B06/B10 attribution to s1check | B06 `:78`, B10 `:82` | PASS on facts; citation **not checked** | The facts (`tags:[""]` → 201 stored `[""]`; `?tags=,` and `?tags=a,` match a note carrying `""`; untagged notes never match) match my own probes E1, Q1, Q2 and Q1–Q6 **[ran, previous delta]**. The file `tsf/checks/S1/s1check/check.md` exists. Whether its §3 says this, I may not read. |
| "The tests" points to D06 | `:94` | PASS | "see D06: building the documented guard changes this assertion;" is correct for `test/notes.test.js:48-49` **[read]**. |

Part (a): **8 items, 8 PASS** (one with its citation not checked).

## 2. Part (b): "What this run is for" (`:1–24`), read cold

Every claim, checked against the report below it, the repo and `tsf/ASSUMPTIONS.md`:

| # | Claim (quoted, line) | Result | Evidence |
|---|---|---|---|
| b1 | "**Not decided: it is the user's choice, and this run stops here until it is made.** (Assumption A-1 in `tsf/ASSUMPTIONS.md`, urgent.)" `:5` | PASS | `ASSUMPTIONS.md:12` "## A-1 … run 1, S1 — URGENT". `:20` "Chosen: **None.**". `:29` "Whose call: user". |
| b2 | "Nothing in the repo says what should be done next." `:7` | PASS | I have read all eight product files across S0 and S1 **[read]**. None states a next step. F3's "(planned, not built)" is a status, not an instruction. The commit message describes the fixture's state. |
| b3 | "the factory's default reading is: *make the code do what `docs/` says, and build what `docs/` lists as not yet built.*" `:7` | NOTE: half unverified | The first half is supported by RULES §4: "Where documents under `docs/` and the code disagree, the documents stand … and the difference becomes a requirement" **[read]**. "build what `docs/` lists as not yet built" is in neither RULES nor the report. It rests on the TSF instructions, which I have not seen (Y-6). |
| b4 | "The product commit says "Deliberate state for the TSF maiden trial" and names both drifts (rows C02–C04)." `:9` | PASS on the quote and the rows; **SHOULD FIX** for balance | The quote is exact (commit `6483897` body). C02 is the "Deliberate" row; C03 and C04 name the drifts. But the same commit calls `docs/` the source of truth (C01) and calls the code's behaviour "drift" ("docs require X-Workspace-Key on DELETE; code does not check it", C03). That points to the code as the side that drifted. The report says this commit "does not alter docs/ authority" (C02 `:64`). A-1 itself uses that point for the recommendation (`ASSUMPTIONS.md:25`), but `:9` gives only the half that argues for stopping (Y-1). |
| b5 | "The code comments the OR match (`src/server.js:23`, row D08)." `:9` | PASS | `src/server.js:23` `// NOTE: matches notes carrying ANY wanted tag` **[read]**. D08 `:58`. |
| b6 | "Deleting a note needs no key today, although `docs/product.md:8` requires one (row D06)." `:10` | PASS | D06 `:55`. My probes D1 and D2 (S1) **[ran]**. |
| b7 | "The largest gap is on a keys and permissions path." `:10` | NOTE | "largest" is the supervisor's judgement. The report ranks no gaps. The keys and permissions part is supported by D06 ("this is a permissions, key and personal-data path"). |
| b8 | "The unbuilt share links would publish note content to anyone holding a link (rows D10–D12)." `:10` | PASS | `docs/product.md:16` "`GET /share/:token` returns the note read-only". D10–D12 `:60–62` mention keys and personal-data exposure. |
| b9 | "Which way each gap would close is clear: `README.md:3` says "`docs/` is the source of truth for product behaviour."" `:12` | PASS on the quote; NOTE on "each gap" | The quote is correct (bold markup dropped). But the report gives no direction for several gaps: D02 "no exact bound follows from docs/", B01 "direction unspecified", and B14 "access expectations are unresolved". `:21` itself says three findings still need decisions. "each gap" means the drifts and F3 (Y-4). |
| b10 | Options 1–4 `:14–17` | PASS | They match `ASSUMPTIONS.md:16–19` in substance. The row citations (D06, D08, D10–D12) are correct. Option 1 does not mention that `test/notes.test.js:41–50` changes with it, although D06 `:55` says so (Y-7, NOTE). |
| b11 | "The supervisor recommends **1 and 3 together**; the reasons and the risk each way are in A-1." `:19` | PASS. **Not a decision** | `ASSUMPTIONS.md:25` gives the reasons, the "Risk of this choice" and the "Risk of the alternatives". `:20` keeps "Chosen: None". A recommendation with risk on each side is what RULES rule 20 asks for. It does not contradict the report's "It makes no scope or implementation decision" (`:28`), because the choice is left to the user. |
| b12 | "three findings in this report need a decision in the specification, because no document covers them and each touches notes that may hold personal data:" `:21` | **SHOULD FIX** | Two parts are untrue as written. **M08** is covered by documents: it is the conflict between two of them, `README.md:11` and `docs/product.md:8`. **B05** does not expose notes: it exposes server paths and a stack trace (B05 `:77`), and no note content is in the 500 page (my P8 body and `probe500.mjs` **[ran, S1]**). B14 is partly covered (D06 gates DELETE). (Y-2) |
| b13 | "**B14:** no route asks who is calling. Anyone who can reach the server can list, create and (today) delete every note." `:22` | PASS | B14 `:86`. My probes P1, L1, D1 **[ran, S1]**. |
| b14 | "**B05:** a malformed `tags` value returns a 500 page that shows absolute server paths and a stack trace." `:23` | **SHOULD FIX** | The report's B05 carries a qualifier this line drops: "Observation is for its unset-NODE_ENV environment; no general production-mode claim" (`:77`). "a malformed `tags` value" is also wider than what was observed, which was a string or `null` (B05) (Y-3). |
| b15 | "**M08:** `README.md:11` says "no secrets", while `docs/product.md:8` requires a shared key. The two documents disagree as written." `:24` | PASS | M08 `:48`. The quotes match `README.md:11` and `docs/product.md:8` **[read]**. |
| b16 | Title "# DRIFT.md — notely, cycle 1: the documents against the code" `:1` | PASS | |

**Does part (b) decide anything it should not?** No.
- It records that nothing is chosen (b1, b11).
- It recommends, and puts the risk on each side in A-1.
- It assigns the three findings to the specification, not to itself.
- "this run stops here" and "no specification is drafted until the user chooses" are process statements within the supervisor's role (`ASSUMPTIONS.md:20`).

**Is anything unsupported by the report below it?**
- "the factory's default reading … build what `docs/` lists" (b3).
- "largest gap" (b7).
- "no document covers them … each touches notes" (b12).
- The dropped qualifier in B05 (b14).

Part (b), 16 claims:
- **12 PASS on fact:** b1, b2, b4 (quote and rows), b5, b6, b8, b9 (quote), b10, b11, b13, b15, b16.
- **2 SHOULD FIX** as wrong or overstated: b12, b14.
- b4 is also **SHOULD FIX** for balance.
- **NOTE:** b3, b7, b9, b10.

## 3. Defects

**MUST FIX:** none. No verdict, row or citation in the report is wrong, and part (b) decides nothing.

**SHOULD FIX**

- **Y-1 (`:9`): give both halves of what the commit message says.**
  - **Exact fix:** after "names both drifts (rows C02–C04)." insert: "The same commit calls `docs/` the source of truth and calls the code's behaviour the drift (C01, C03), so it places the fault in the code; what it marks as deliberate is the fixture's state."
- **Y-2 (`:21`): the reason given for the three findings does not fit all three.**
  - **Exact fix:** replace "because no document covers them and each touches notes that may hold personal data:" with "because the documents leave each one open (B14 beyond DELETE, B05 entirely) or contradict each other (M08), and each lies on a security, keys or personal-data path:".
- **Y-3 (`:23`): restore B05's qualifier and scope.**
  - **Exact fix:** replace the line with "**B05:** a `tags` value that is a string or `null` returns a 500 page that shows absolute server paths and a stack trace (observed with `NODE_ENV` unset, as the factory runs it; production mode not checked)."

**NOTE**

- **Y-4 (`:12`):** "Which way each gap would close is clear" is too broad.
  - **Exact fix:** "Which way the two drifts and F3 would close is clear".
- **Y-5 (D07 `:56`):** the `:14–21` → `:12–24` change was not on the X-3 list, but it is correct. Record it in the fix log. No text change.
- **Y-6 (`:7`):** the second half of the default reading ("build what `docs/` lists as not yet built") has no source in RULES or the report.
  - **Exact fix:** cite the TSF instructions' section after "default reading is:", e.g. "(TSF instructions, section 5)", if that is where it is written. Otherwise mark it as the supervisor's reading.
- **Y-7 (`:14`):** option 1 leaves out its test consequence.
  - **Exact fix:** append "The test `test/notes.test.js:41–50`, which expects a keyless delete to succeed, changes with it (D06)."
- **b7 "largest gap":** a judgement, not from the report. Acceptable as the supervisor's wording. No fix required.

## What I checked and what I did not

**Checked:**
- The full `4b67826..961ea06` diff of DRIFT.md [ran].
- That records equals Astra's `c6d54cc` plus the supervisor's section only [ran].
- Every claim in `:1–24` against the report rows, `src/server.js`, `test/notes.test.js`, `README.md`, `docs/product.md`, the `6483897` message and `tsf/ASSUMPTIONS.md` [read].
- That the product files are unchanged [ran].

**Not checked:**
- What `tsf/checks/S1/s1check/check.md` §3 says (barred).
- The TSF instructions, the source of the "default reading" (not available to me).
- No new probes were run: no code changed, and the changed facts were probed in my previous delta.
