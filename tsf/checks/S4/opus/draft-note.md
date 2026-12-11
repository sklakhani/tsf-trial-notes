# S4 draft note: Opus (drafter)

**Branch.** `tsf/w/3-01-opus`, after `git merge --no-edit cea4a2b…`, which made merge commit `47180d7`. Following the brief, I did **not** open anything under `tsf/checks/S4/` except this file, and no `key.md` of any stage. The S4 keys arrived with the merge, unread.

**Written.**
- `tsf/spec/SPEC.md`, the sections the brief asks for: §2 users and roles, §4 scope, §5 flows, §6 requirements, §17 glossary.
- §3 and §7–§16 as headings only, each marked "drafted in S5–S8".
- `tsf/spec/TRACE.md`: 35 rows (Must 13, Should 13, Later 9).
- This note.

**Inputs read.**
- README.md, docs/product.md, src/server.js and test/notes.test.js, all read earlier in run 3.
- tsf/source/2026-12-10-run2-A1-answer.md.
- tsf/spec/SPEC.md §1.
- tsf/spec/DRIFT.md.
- tsf/spec/RESEARCH.md: its headings, plus my own knowledge of it as the drafter of slice (b) and checker of the rest.
- tsf/DECISIONS.md (D-1 to D-14) and tsf/ASSUMPTIONS.md (A-1 to A-6), read in full at `47180d7`.

## Followed as settled

- **Every "Chosen" in D-1 to D-14 and A-2 to A-6.**
- **The user's calls not yet reviewed are drafted under their Chosen option and cited:**
  - A-2 (roles), in §2;
  - A-3 (the freeze), in §4, §6.4 and R-25;
  - A-5 (the boundary), in §2, §4 OUT-4, §5.2 step 2 and §5.4.
- **The three routes, the status codes and the bodies** are taken from D-2, D-4 to D-8, D-12 and D-14 exactly.
- **The existing test change** is taken from D-10 (R-1.2).
- **The document changes** are taken from D-11 (R-26). The README sentence is quoted from D-11 as corrected on 2026-12-11.

## What I assumed (inference, not input). Each is marked or cited where it appears

1. **Must is the smallest set** for the three changes plus "what works keeps working". That set is:
   - the delete guard's core: R-1 to R-4 and R-6;
   - AND: R-8;
   - create, read, revoke, unguessable and not-found: R-10 to R-14;
   - create and list unchanged: R-23, R-24.

   Every edge a decision settles is Should.

   R-6 (key before lookup) is Must, because `docs/product.md:8` makes a missing key return 401 whatever the id. Reading it as Should would be just as defensible.
2. **The operator's rotation consequence.** D-2 says to rotate by restarting, and A-4 says a restart empties the store. I stated that a rotation therefore loses every note and link (§5.2 step 4). This combines two entries, and is not a new decision.
3. **A leaked key lets its holder delete any note until the restart** (§5.2 step 5). This follows from the documents, but neither entry states it.
4. **Test setup in the acceptance criteria.** "A server" means `makeApp()` started with the named environment. R-21.1 treats "a fresh instance" as a restart. Both are test conveniences, not product behaviour.
5. **The Later items (R-27 to R-35) get criteria that only sketch the behaviour.** Their statuses are not decided (R-27 says "a JSON error"; R-31 says "a stated status"). They are recorded, not specified.
6. **Section names.** §3, §7, §14 and §16 are named from the entries that refer to them: D-11 "section 3 (Baseline…)"; A-2 "section 7 … who may do what"; A-3 "14 (risks)"; A-5 "16 (what only the user can do)". The other placeholders carry a number only, because I do not know the template's names for them.

## Questions raised with the supervisor: answered 2026-12-11 (records e949248)

The supervisor answered all four and recorded the rulings in `tsf/DECISIONS.md` at records `e94924874080f63f2eac9d7d3697fbf7fe1d2e3c`. I read them there read-only, with `git diff cea4a2b e949248 -- tsf/DECISIONS.md`. I did not merge that commit.

The draft now applies each ruling, and nothing else changed:

| Question | Ruling | Applied in |
|---|---|---|
| Q1 | D-8 | R-16.4 and R-16.5 |
| Q2 | D-14, extended | R-20.3, and R-20's title |
| Q3 | D-1 | R-5.1 and R-5.2; §5.2 step 1 |
| Q4 | D-15, new | R-25.3; TRACE R-25 |

The four questions as originally asked follow.

These are marked in the draft where they bite. I sent them in a separate message for a D-/A- number.

- **Q1. How the share routes read `:id`.** `POST /notes/:id/share` and `DELETE /notes/:id/share` are new. Today `DELETE /notes/:id` uses `Number(req.params.id)`, so `0x7` finds note 7 and `abc` gives 404 (DRIFT B11). No entry says whether the new routes read `:id` the same way.
  - My proposal: the same way, for consistency under the freeze.
  - Not written into any requirement. R-16 uses only absent numeric ids.
- **Q2. Malformed paths under `/notes/:id/share`.** D-14 adds an error handler for paths under `/share/` only. `POST /notes/%E0%A4%A/share` is a new route outside that prefix, so it would return Express's 400 with a stack (RESEARCH O-B13; s3check C1).
  - My proposal: extend D-14's handler to the two `/notes/:id/share` routes.
  - Not written. R-20 covers only `/share/`.
- **Q3. The D-1 startup warning.** D-1 says "prints one warning line that deletes are disabled", but gives no wording or stream.
  - My proposal: one line on stderr naming `WORKSPACE_KEY`.
  - R-5.1 requires only one line "stating that deleting notes is disabled".
- **Q4. Whether a test should pin the frozen 500s.** R-25.3 says `tags` given as a string, and `?tags[toString]=x`, still give 500 (A-3: "The Builder … must keep the same parsing, the throw included, and must not fix it silently"). A test asserting a 500 pins a leak in place.
  - My proposal: assert the status only, never the stack, or leave R-25.3 to review rather than a test.

## What I did not do

- I wrote no product code and changed no README, docs, test, package or CI file.
- I opened nothing under `tsf/checks/S4/` except this file, and no `key.md`.
- I did not fill §3 or §7–§16 (left to S5–S8).
- I filled no tickets, tests or result columns in TRACE.
- I re-ran no research, and fetched nothing. Every outside fact is cited to RESEARCH.md by finding id (O-Bn) or to a D-/A- entry, which cite their own sources.
- I did not verify that every RESEARCH.md finding id (O-B1 to O-B17) will survive its round-2 edits. The ids are from the version merged at `47180d7`.
- No `gh`, push or fetch.
