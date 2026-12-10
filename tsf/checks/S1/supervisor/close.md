# S1 close — the supervisor's rulings and fix log

Stage S1 of run 1, closed 2026-12-10.

## Who did what

| Role | Agent | Record |
|---|---|---|
| Slice audit | Opus | `tsf/checks/S1/opus/audit.md` (b3132da), also Opus's answer key for checking the merge |
| Slice audit, then merge | Astra | `tsf/checks/S1/astra/audit.md` (2338c12); merge `tsf/spec/DRIFT.md` (ed120c4, then b1bb922, then c6d54cc) |
| Checker, new agent in Grok's seat | s1check (Claude Sonnet) | key `key.md` (50022d5, written before the draft existed), `check.md`, `delta.md`, `delta2.md`, `delta3.md` |
| Checker of the merge | Opus | `check.md`, `delta.md`, `delta2.md`, `delta3.md` |
| "What this run is for" | supervisor | checked cold by both checkers (delta2, delta3) |

Without Grok, both Opus and Astra audited the one slice (the repo has two short documents, so it was not split). Opus's audit doubles as its key for checking the merge. It was committed before the merge existed (22:28:31 against 22:32:08 UTC), but Astra, as the merger, necessarily read it. That is the cost of the substitution; s1check's key was kept from Astra throughout.

## Fix rounds

- **Round 1** (to Astra): every SHOULD FIX and NOTE from both checks was accepted; none was declined.
- **Round 2** (to Astra, the last allowed): Opus's X-1 to X-5 and s1check's N-a to N-f.
- **Supervisor's section**: one revision after delta 2, applying Opus's Y-1 to Y-4, Y-6 and Y-7 and s1check's S-a, S-b, N-g, N-h, N-j, N-k and N-l.

Rulings and provenance notes:
- **X-1 provenance**: Opus reported that D06's added text was not on the list sent to it. That text came from item 11 of the round-1 fix list to Astra; the summary sent to Opus left it out. Opus's correction (header-name case is settled by RFC 9110 §5.1) was applied in round 2.
- **Y-5**: D07's change from `:14–21` to `:12–24` was not on the list but is correct (the create test spans `test/notes.test.js:12–24`). Recorded; no text change.
- **N-i** (grammar in "The tests", Astra's text): declined as a nit.
- **s1check's S-a** was applied in the supervisor's section, citing the run, not in row B05, because the fix rounds for Astra's rows were spent.

## Edits after the last check, not re-checked

Both checkers passed the supervisor's revised section with no MUST FIX (Opus delta3 at 2c5688c; s1check delta3 at 4b0ece7). The supervisor then applied their remaining points using their own wording. These edits were **not** checked again:

1. **Opus Z-1:** A-1 in `tsf/ASSUMPTIONS.md` now quotes the default reading exactly as `DRIFT.md` does, from TSF 0.6.1 section 5, and says that `README.md:3` makes closing the difference mean changing the code.
2. **Opus Z-2:** the stop conditions in `DRIFT.md` are now a quotation of TSF section 5, not a paraphrase. The text now says "meet the first two conditions".
3. **Opus Z-3 and s1check N-n:** B05 in the section now says "not an array (a string and `null` observed by Opus, an object by s1check)". It credits both Opus (`probe500.mjs`) and s1check with seeing the stack frames in the response body.
4. **Opus Z-4 and s1check N-m:** "each lies on" became "all but the tag-filter edges lie on".
5. **s1check N-o:** "places the fault in the code" became "describes the code as the side that differs".

## The outcome

- Every document statement and every built-but-undocumented behaviour has one row in `tsf/spec/DRIFT.md`, mapped back to both audits.
- No verdict changed between the merge and the close. No checker found a MUST FIX at any point.
- The run ends here (TSF section 5, S1). The default reading is unsafe to carry on under: the drift looks intentional, and a gap lies on a keys path. A-1 carries the menu and the recommendation.
