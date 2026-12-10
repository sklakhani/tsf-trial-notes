# S1 final delta check — `tsf/spec/DRIFT.md` fix round 2 and the supervisor's opening section (checker `s1check`)

Compared: `4b67826` (graded in `delta.md`, commit 17476ad) → `961ea06d7509a8ba024be0ad9fa0a58ddb434ef8`, `tsf/spec/DRIFT.md` only. Method: **READ** (both versions dumped outside the repo; line-level opcodes, then token-level diff of each replaced line). The file goes 171 → 193 lines. Changed regions and nothing else: new lines 1–2 (title) and 4–24 (the opening section, replacing the old one-line placeholder), and one line each at old 33 (D06), 44 (C04), 55–56 (B05, B06), 60 (B10), 72 (the tests paragraph). Every other line is byte-identical (coverage tables, all other rows, the scope paragraph, lines 26–32 of the new file).
**RAN** (by me, in `/root/work/tsf-wt/w/1-05-s1check`, clean environment, `unshare -n` with loopback, `PORT=4105`, throwaway script outside the repo, nothing committed, `git status` empty): a probe to settle two changed facts — the `?tags[x]=1` clause and the "stack trace" in the opening section. Results in §2 and §3.
**Not opened:** `tsf/ASSUMPTIONS.md` (the opening section cites its A-1; outside my brief for this check, which is DRIFT.md read as a cold reader). The records diffstat showed that file exists (21 added lines); its content I did not read.

## 1. Verdict

**Fix round 2: PASS on every item.** **Opening section: PASS on citations and quotes (all rows, file lines and quotes are true and exact), it decides nothing it should not, but two SHOULD FIX and five NOTE.** The SHOULD FIX items are traceability, not falsehood: one sentence the rows below do not support (stack trace in the response), and decisions the section hides inside its options. No MUST FIX.

## 2. Fix round 2

| Item | What changed | Result |
|---|---|---|
| **N-a** consequence in "The tests" | line 94 now reads "…encoding the behavior contrary to D06; see D06: building the documented guard changes this assertion; it does not verify the note is gone or check a missing/wrong key." | **PASS.** NOTE N-i: the spliced sentence leaves "it" pointing at the wrong thing; split into two sentences ("See D06: … . The test does not verify the note is gone …") |
| **N-b** "not a weakening" | D06 end: "that is a change to an existing assertion that a ticket must name (RULES §2 rule 14); whether it needs a ruling is for the specification." | **PASS.** Exactly my suggested wording; the ruling is no longer decided in the report |
| **N-c** provenance label | B06 and B10: "RAN by s1check (tsf/checks/S1/s1check/check.md §3, in the clean environment inside the network namespace)." | **PASS.** `check.md` §3 is the section holding the empty-tag, empty-filter and untagged results; the clause is accurate |
| **N-d** C04's own sentence | C04: "The message names this drift accurately; it is silent on the test that cannot tell AND from OR (test/notes.test.js:26–39) and on every B row." C03 keeps the README/product + test + B-row sentence. | **PASS.** True of the message (it says nothing about tests or B rows); the duplicate is gone and C04's sentence is specific to F2 |
| **N-f** test line ranges | D07 "tests :12–24,26–39"; C04 "test :26–39". I searched the new file: no `26–38` or `41–49` remains. | **PASS** |
| **D06**: header-name case dropped; "whether the key value is compared case-sensitively" added | D06 unspecified list now: "…an empty-string WORKSPACE_KEY, a repeated or blank header, whether the key value is compared case-sensitively, and whether reads/writes need protection are unspecified." | **PASS, and I concede my N4 point.** HTTP field names are case-insensitive (RFC 9110 §5.1 — **recalled, not fetched**; DRIFT.md itself cites no RFC, so no unchecked external fact entered the file), so "header-name case" was never an open product question; the key *value* is the real one. My key and check listed it in error |
| **B10** `?tags[x]=1` | now: "?tags[x]=1 is read as the object {x:"1"} and stringified to [object object], so it matches only a note carrying that literal tag (none unless one is created); RAN by Opus in the S1 delta check." | **PASS — the correction is right and my earlier text was incomplete.** I ran: with no such tag, `?tags[x]=1` → `[]`; after creating a note with `tags:["[object Object]"]` (201, stored `["[object object]"]`, lowercased on save), `?tags[x]=1` → that note; `?tags[y][z]=2` → that note too. So "matches nothing" (my `check.md` U10) was true only for a store without such a tag. Wording nit: `String({})` is `[object Object]`; the lowercase form comes from `S:22` — the outcome is as stated. "RAN by Opus" is Opus's check, unseen by me; I reproduced the fact myself |
| **B05** script label | "Opus's probe500.mjs script" in place of `` `O:probe:probe500.mjs` `` | **PASS.** Unambiguous: a file, not a probe id |
| **Nothing else moved** | opcode list: insert 1–2, replace old 2 → new 4–24, and single-line replaces at old 33, 44, 55, 56, 60, 72 | **PASS** |

## 3. The opening section "What this run is for" (new lines 3–24), as a cold reader

### 3.1 Every factual claim, citation and quote

| Claim | Where it is supported | Result |
|---|---|---|
| "Assumption A-1 in `tsf/ASSUMPTIONS.md`, urgent"; "the reasons and the risk each way are in A-1" | `tsf/ASSUMPTIONS.md` | **UNVERIFIED** — not opened (see top). The file exists per the diffstat |
| "The product commit says "Deliberate state for the TSF maiden trial" and names both drifts (rows C02–C04)" | commit message; C02 quotes it, C03/C04 the drifts | **TRUE**; the quote is exact; the rows are right |
| "The code comments the OR match (`src/server.js:23`, row D08)" | `S:23` `// NOTE: matches notes carrying ANY wanted tag`; D08 | **TRUE** |
| "Deleting a note needs no key today, although `docs/product.md:8` requires one (row D06)" | `S:29–33`; `D:8`; D06 | **TRUE** (ran: keyless and wrong-key DELETE → 204) |
| "The unbuilt share links would publish note content to anyone holding a link (rows D10–D12)" | `D:14–17` ("Public share links", token, read-only note); D10–D12 mention keys and personal-data exposure | **SUPPORTED** as a reading of the planned feature; it is a description of a plan, not an observation — it says "would" |
| "`README.md:3` says "`docs/` is the source of truth for product behaviour.""" | `R:3` | **TRUE** (the bold marks are dropped; text exact) |
| Option 1: key check on DELETE (D06); tag filter to every listed tag (D08); F3 stays planned | D06, D08, D09 | **TRUE** to the rows |
| Option 3: "Build public share links, F3 (D10–D12)" | D10–D12 | **TRUE** |
| "B14: no route asks who is calling. Anyone who can reach the server can list, create and (today) delete every note." | B14; `S:9–34` | **TRUE** (ran: no route reads any credential) |
| "B05: a malformed `tags` value returns a 500 page that shows absolute server paths and a stack trace." | B05 says "absolute server paths in the response and **stack traces in stderr**" | **TRUE by my run, but NOT SUPPORTED by row B05** — see S-a |
| "M08: `README.md:11` says "no secrets", while `docs/product.md:8` requires a shared key. The two documents disagree as written." | `R:11` "No external services, no secrets."; `D:8`; M08 | **TRUE**, quote exact |
| "Nothing in the repo says what should be done next" | README/product/commit: F3 is "planned, not built" (`D:14`), which names a plan, not an order | **TRUE enough**; see N-j |
| "the factory's default reading is: make the code do what `docs/` says, and build what `docs/` lists as not yet built" | RULES §4 says "Where documents under `docs/` and the code disagree, the documents stand … the difference becomes a requirement quoted from them." The "build what is not yet built" half is not in RULES.md | **HALF SUPPORTED / half unverifiable** from what I may read (the TSF instructions are not visible to me); see N-j |

### 3.2 Does it decide anything it should not?

**No.** It leaves the choice to the user ("Not decided: it is the user's choice"), lists four options, and puts the supervisor's preference under its own sentence ("The supervisor recommends 1 and 3 together"). It does not alter a document, a ruling or a requirement. Two places lean toward a decision and are covered below (S-b, N-k).

### 3.3 Is anything unsupported by the report below?

- **S-a:** the stack trace in the response (above).
- **S-b:** the options hide open decisions the report itself records (below).
- "The audit below shows it is not safe to carry on under that guess" — the report body "makes no scope or implementation decision" (line 28); the "not safe" judgement is the supervisor's. N-k.

## 4. Defects

**No MUST FIX.**

**SHOULD FIX**
- **S-a — a claim in the opening section that the rows do not carry.** Line 23: "a malformed `tags` value returns a 500 page that shows absolute server paths and a stack trace." Row B05 puts the stack traces in **stderr** and only the paths in the response. I ran it: the response body of `POST /notes {"text":"x","tags":"a"}` contains `TypeError: tags.map is not a function` and the stack frames (`at file:///…/src/server.js:14:51`, `at Layer.handle … (…/node_modules/express/lib/router/layer.js:95:5)`, …) with absolute paths, in an environment with `NODE_ENV` unset. So the sentence is true, and B05 is the thinner of the two. Fix (either, in B05): append "The response body itself carries the TypeError and the stack frames (RAN by s1check, `tsf/checks/S1/s1check/` probe, `NODE_ENV` unset)"; or reword the opening sentence to "shows absolute server paths". The first is better: the freeze should carry the fact where it can be traced.
- **S-b — the options contain decisions that the report records as open.** Option 1 says "Add the workspace key check to deleting a note (D06). Make the tag filter match every listed tag (D08)." D06 lists as **unspecified**: what the server does when `WORKSPACE_KEY` is unset, comparison method, error body, order against not-found, empty-string key, repeated/blank header, key-value case; D08 lists case, whitespace, empty and repeated parameters. Option 3 ("Build public share links") is in the same position (D10–D12: who can create a link, token lifetime and storage). The section's list of "three findings … need a decision in the specification" (B14, B05, M08) leaves these out. A reader choosing "1" is choosing the sentence, not the unset-key behaviour. Fix: add a fourth bullet after line 24: "**D06, D08, D10–D12:** the documents state the behaviour but not its edges — for the key check, what the server does when `WORKSPACE_KEY` is unset, and how the value is compared; for the filter, empty and repeated values; for share links, who may create one and how long a token lives. Each is an open question for the specification, not settled by any option above." And attach "(edges open: D06, D08)" to options 1 and 3.

**NOTE**
- **N-g — the opening section is not in the coverage tables.** Not a defect (it is not source text), but the "Coverage: every source line" tables still list only README/docs/commit; the section has no "READ/RAN" tag either. Optional: one line under the section: "This section is the supervisor's, written after the audit; it cites rows, not new observations."
- **N-h — "M08 … no document covers them"** (line 21: "because no document covers them"). For M08 both documents *do* cover the matter — and disagree. Fix: "because no document settles them".
- **N-i — grammar of the tests paragraph (line 94)**; see §2 N-a.
- **N-j — "the factory's default reading"** (line 7) is half supported by RULES §4 ("the documents stand…the difference becomes a requirement"); the second half ("build what docs/ lists as not yet built") is not in RULES.md. I cannot see the TSF instructions. Fix: cite the source of the default ("RULES §4; TSF instructions §5") or write "the default reading, from RULES §4, for a drift".
- **N-k — "The audit below shows it is not safe…"** (line 7) and "makes no scope or implementation decision" (line 28) sit in one file; the first is a judgement. Fix: "The audit below records facts that make that guess risky: …", or move the line 28 sentence under "the rows below". Also: the "Deliberate state for the TSF maiden trial" quote tells that the *state of the fixture* is deliberate for the trial; C02 itself says "intent beyond message unknown". The section's "The drift looks intentional" is hedged ("looks") but is stronger than C02. Fix: "The product commit calls this state deliberate for the trial (C02); that tells the gap is known, not which side the user wants."
- **N-l — option 2: "Nothing in the product changes."** The documents are part of the product; say "No code changes." (RULES §2 rule 15 governs when documents may change; that is the user's gate.) And "Which way each gap would close is clear" (line 12) — the *direction* is clear from `R:3`; the edges are not (S-b). Fix: "The direction each gap would close is stated by README.md:3; its edges are not (see below)."

## 5. What I checked and did not

**Checked:** all changed regions of DRIFT.md at token level; every round-2 fix item named for me (N-a, N-b, N-c, N-d, N-f) and the other checker's items carried in the brief (D06 header-name case, B10 `?tags[x]=1`, B05 label); that nothing else changed (opcode check and a search for leftover old ranges and labels); every row id, file line and quote in the opening section against the report, the code (`S:23`, `S:29–33`), `docs/product.md:8,14–17`, `README.md:3,11`, and RULES §4; two claims by running them (`?tags[x]=1` with and without a note carrying the literal tag; the 500 response body).
**Not checked:** `tsf/ASSUMPTIONS.md` (A-1, "urgent", "reasons and the risk each way"); the TSF instructions behind "the factory's default reading"; RFC 9110 §5.1 (recalled, not fetched); the Opus delta check (so "RAN by Opus in the S1 delta check" rests on DRIFT.md, though I reproduced the fact); the other files in the records commit.
