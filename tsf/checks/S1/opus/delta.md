# S1 delta check — DRIFT.md fix round 1 (Opus)

Run 1, stage S1, checker. Written 2026-12-10.

Tags: **[read]** = I read the text at the location given. **[ran]** = I ran it and saw the output. **[fetched]** = I fetched it today from the source.

## 0. What I compared

- **Diff:** `git diff ed120c4 b1bb922 -- tsf/spec/DRIFT.md`, plain and with `--word-diff=plain` **[ran]**. Run from my worktree, which shares the object store, so I did not touch Astra's worktree.
- **Astra's worktree**, read only: `HEAD` is `b1bb9226952a510e400aa85be393d34f228ef7f6` (parent `ed120c4`, author TSF Astra) **[ran]**. `git status --short` was empty **[ran]**.
- **Records:** `tsf/spec/DRIFT.md` at records `4b6782685f1d3665df79a7647ce448bc0eef9f88` has the same blob as at `b1bb922` **[ran: rev-parse]**.
- **Size:** `b1bb922` changes only `tsf/spec/DRIFT.md`: 37 insertions, 37 deletions, still 170 lines **[ran]**.
- **Not read:** the other records files changed by `4b67826` (`tsf/ASSUMPTIONS.md`, `tsf/checks/S1/s1check/check.md`). The brief limits me to DRIFT.md, and the s1check key is barred.

## 1. Did anything else move?

**Hunk boundaries** **[ran]**: the hunks are `@@ -5,66 +5,66 @@` and `@@ -167,4 +167,4 @@`.
- Lines 1–4 are untouched: the title and the supervisor's placeholder.
- Lines 71–166 are untouched: "The tests" section and both coverage tables.

**Inside the hunks**, I read every changed word against the fix list.

Rows whose text did not change at all: M00, M02, M03, M04, M05, M07, D01, C01, C02, B13, B15, B16, B18.

Everything else that changed is a listed fix, a probe relabel under S-3, or one of the other checker's listed items, with **one exception**. D06 gained "an empty-string WORKSPACE_KEY, header-name case, a repeated or blank header". This is not among the items your message lists (see X-1 below).

No verdict changed.
- D03 and D07 still state AGREE in new wording: "**AGREE (routes exist) / see D06 for the unbuilt guard.**" and "**AGREE (tags exist) / see D08 for the match rule.**".
- Every other verdict keyword is unchanged **[read]**.

## 2. Settling the changed facts

Run in the clean environment of RULES §5.2, inside `unshare -n` with loopback up, from the worktree top, with `HOME=/root/work/tsf-wt/home/1-01-opus` and `PORT=4101`.
- One fresh server process, probed by a throwaway `delta.mjs` kept in my scratchpad and not committed.
- The product-only diff against `6483897` exited 0, and `git status --short` was empty before and after **[ran]**.

Probe results **[ran]**:

| Probe | Request | Result |
|---|---|---|
| E1 | POST `tags:[""]` | `201 {"id":1,"text":"empty-tag","tags":[""]}` |
| E2 | POST `tags:["a"]` | `201` |
| E3 | POST with no tags | `201` with `"tags":[]` |
| Q1 | `?tags=,` | `["empty-tag"]` |
| Q2 | `?tags=a,` | `["only-a","empty-tag"]` |
| Q3 | `?tags=a` | `["only-a"]` |
| Q4 | `?tags[x]=1` | `[]` |
| E4 | POST `tags:["[object Object]"]` | `201 … "tags":["[object object]"]` |
| Q5 | `?tags[x]=1` | `["objtag"]` |
| Q6 | `?tags=a,a` | `["only-a"]` |

In none of Q1–Q6 does the untagged note match.

Outside fact: RFC 9110 §5.1 "Field Names", line 1468 of https://www.rfc-editor.org/rfc/rfc9110.txt: "Field names are case-insensitive" **[fetched today]**.

## 3. PASS or FAIL per fix item

| Item | Where now | Result | Evidence |
|---|---|---|---|
| S-1 test consequence of D06 | D06 (`:33`) | PASS | Appended: "Closing it toward docs/ also changes test/notes.test.js:41-50, which asserts 204 with no key; that is a change to an existing assertion a ticket must name, not a weakening (RULES rule 14)." The words differ slightly from my fix, and the meaning is the same. |
| S-2 source comment in D08 | D08 (`:36`) | PASS | "The source comment (src/server.js:23, `// NOTE: matches notes carrying ANY wanted tag`) documents OR; the commit message calls the fixture state deliberate." Matches `src/server.js:23` **[read]**. |
| S-3 probe labels | `:8` and all rows | PASS | `:8` now defines "`O:probe:<id>` … bare `O:<id>` is an O audit row". All six rewrites I named were made: M06, D06a, D06, C03, B09, B11. Every other probe reference was also relabelled: D02, D04, D05, D07a, D08–D12, C04, C05, B01–B12, B14, B17. A grep for an unqualified `O:` plus P/T/L/S/O and a digit finds nothing **[ran]**. M00 "READ O:R1" now correctly means row R1. Small blemish: B05 `O:probe:probe500.mjs` names a script, not a probe id (X-4). |
| S-4 third classification difference | `:12` | PASS | "Three classifications differed" plus my sentence on O:C1 → C01, verbatim. |
| S-5 history | `:10` | PASS | "History: one commit (6483897) added all product files together (git log --name-status, RAN by Opus in S1); no history orders the documents against the code; the only evidence of intent is the commit message (C02–C05)." |
| N-1 M01 evidence | M01 (`:19`) | PASS | "**RAN** M:T, M:P;" removed. |
| N-2 M06 restart evidence | M06 (`:24`) | PASS | "**RAN** O:probe:R1 restart -> []; A:P shows in-memory behaviour only." |
| N-3 M08 locator | M08 (`:26`) | PASS | "src/server.js:40 reads PORT only (:39 reads process.argv[1])". Correct **[read]**. |
| N-4 test ranges | D06a, D08, B10 | PASS as listed | D06a `:41–50`, D08 `:26–39`, B10 `:26–39`. My N-4 was incomplete: the same short range survives in D07 (`tests :14–21,26–38`) and C04 (`test :26–38`) (X-3). |
| N-5 rule 15 and §5.2 key | D06 and M08 | PASS | §5.2 reserve: in D06. Rule 15: in M08 ("README.md cannot change before the gate (RULES rule 15)"), which D06 cross-references ("README:11 … unresolved"; M08 "Direction and uncertainty are D06"). That placement is acceptable. |
| N-6 money and sign-in | `:170` | PASS | READ now says "no statement or code about payment, accounts or sign-in exists in the slice". "billing, sign-in implementation" was removed from NOT CHECKED, and "deployed systems" was kept. |
| N-7 valid-key wording | D06 (`:33`) | PASS | "no valid-key behaviour exists to test: the code reads no key (src/server.js:29–33, :40)". |
| N-8 clients | D08 (`:36`) | PASS | "No client exists in the repo; an outside client relying on OR would see fewer notes". |
| Other checker, B06 `tags:[""]` | B06 (`:56`) | PASS | E1: `201`, stored `[""]` **[ran]**. Matches `src/server.js:14` (`String("").toLowerCase()` is `""`) **[read]**. |
| Other checker, B10 additions | B10 (`:60`) | **FAIL (one clause)** | Correct: `?tags=,` and `?tags=a,` match the note carrying `""` (Q1, Q2), and untagged notes never match (Q1–Q6). Not correct: "?tags[x]=1 matches nothing". It matched nothing only while no note carried the tag `[object object]` (Q4). Once one did, it matched that note (E4, Q5), because `String({x:"1"})` is `"[object Object]"`, lowercased by `src/server.js:22` **[read]**. "Duplicates in the wanted list are not discussed by any document" is true **[read]**, and Q6 shows they are harmless under OR. (X-2) |
| Other checker, M08 "disagree now" | M08 (`:26`) | PASS | `docs/product.md:8` speaks in the present tense of "the server's `WORKSPACE_KEY` env var" under "F1. Notes (built)". `README.md:11` says "no secrets." As written they disagree **[read]**. "who edits it is not decided here" is correct: it reports and does not decide. |
| Other checker, C03/C04 silence | C03 (`:43`), C04 (`:44`) | PASS on facts | The message is silent on M08, on the test and on the B rows **[read: `git log -1 --format=%B 6483897`, S1]**. The identical sentence appears in both rows, and in C04 its mention of the D06 test is off-topic (X-5). |
| Other checker, D05 timestamp | D05 (`:31`) | PASS | Notes are `{ id, text, tags }` with no time field (`src/server.js:14`) **[read]**. |
| Other checker, D03/D07 wording | D03 (`:29`), D07 (`:34`) | PASS | Verdict still AGREE, with a pointer to D06 and D08. |
| Other checker, final section | `:170` | PASS | "PORT with non-digits (not runnable under RULES §5.2)" is correct: §5.1 requires digits only. "ci.yml and package.json beyond the commands README names (outside the slice; protected files)" is correct per RULES §4. |
| Unlisted D06 addition | D06 (`:33`) | see X-1 | |

Totals: 20 listed fix items (S-1 to S-5, N-1 to N-8, and the other checker's 7). **19 PASS, 1 FAIL** (the B10 `?tags[x]=1` clause). In addition there is one unlisted change (X-1).

## 4. New defects introduced by the edits

**SHOULD FIX**

- **X-1. D06 (`:33`) contains an unlisted change, and one of its points is wrong.**
  - "an empty-string WORKSPACE_KEY, header-name case, a repeated or blank header" was added to the unspecified list. It is in none of the items you listed.
  - Two of the three points are real gaps the document leaves open: an empty key, and a repeated or blank header.
  - "Header-name case" is not unspecified. HTTP settles it: RFC 9110 §5.1, "Field names are case-insensitive" **[fetched today]**.
  - **Exact fix:** replace "an empty-string WORKSPACE_KEY, header-name case, a repeated or blank header," with "an empty-string WORKSPACE_KEY, a repeated or blank header, whether the key value is compared case-sensitively,". Then record in the fix log where the addition came from.
- **X-2. B10 (`:60`) "?tags[x]=1 matches nothing" is false in a reproducible state** (E4, Q5).
  - **Exact fix:** replace it with "?tags[x]=1 is read as the object `{x:"1"}` and stringified to `[object object]`, so it matches only a note carrying that literal tag (none, unless one is created)".

**NOTE**

- **X-3.** My N-4 named only three places. The same short test range remains in D07 (`tests :14–21,26–38`) and C04 (`test :26–38`). The tag test is `:26–39`.
  - **Exact fix:** in both, `26–38` → `26–39`.
- **X-4.** B05 (`:55`) `` `O:probe:probe500.mjs` `` names a script, not a probe id from my audit.
  - **Exact fix:** "O:probe:P8–O:probe:P10 and its probe500.mjs script".
- **X-5.** C03 and C04 carry the same sentence word for word. In C04, "on the test that encodes D06 (test/notes.test.js:41–50)" concerns F1, not F2.
  - **Exact fix:** in C04, replace it with "on the test that cannot tell AND from OR (test/notes.test.js:26–39), and on every B row". Keep "on the README/product conflict (M08)" only in C03.

**MUST FIX:** none. No verdict is wrong, and nothing outside the fix scope moved except X-1.

## What I checked and what I did not

**Checked:**
- The full `ed120c4..b1bb922` diff of DRIFT.md, word by word [ran/read].
- That the records copy is the same blob [ran].
- That lines 1–4 and 71–166 are untouched [ran].
- Every changed fact against `src/server.js` [read].
- The B06 and B10 additions by probe [ran].
- RFC 9110 §5.1 [fetched].
- That no product file changed [ran].

**Not checked:**
- The other checker's key and Astra's audit (barred).
- `tsf/ASSUMPTIONS.md` and the fix list itself as a file. I relied on your message for which items were accepted.
- Where X-1's unlisted text came from.
- I did not test PORT with non-digits (RULES forbids it).
