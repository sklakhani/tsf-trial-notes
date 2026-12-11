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

## Fix round 1 (2026-12-11)

**The ruling.** `tsf/checks/S4/supervisor-ruling-1.md` at records `4c5aa4e`, read read-only. I also read the two checks it rules on, `tsf/checks/S4/astra/check.md` and `tsf/checks/S4/s4check/check.md`, for detail. I did not read their `key.md` files. D-2 and D-5 were read in `tsf/DECISIONS.md` at `4c5aa4e`, with `git diff e602088 4c5aa4e`.

**What changed.**
- Only SPEC §2, §4, §5, §6 and §17, and `TRACE.md`. §1 and the §3/§7–§16 placeholders are byte-identical (checked with `diff` against the previous commit).
- §6 is renumbered: 67 requirements (Must 18, Should 37, Later 12), one TRACE row each.

| Ruling item | Applied |
|---|---|
| 1. Comparison and repeated header (D-2 as ruled) | **R-5:** more than one raw header gives 401 before any comparison. R-5.2: key `k, k` with two `k` lines gives 401. R-5.3: a single `k, k` header gives 204, as the control. **R-6:** a code-review criterion for the order: unset or empty → repeated → missing → SHA-256 digests compared with `timingSafeEqual`. It claims only that the digest comparison is timing-safe. **R-4.2:** the right key differing only in case gives 401. §5.2 step 3 updated. |
| 2. Empty filter contradiction | **R-15** applies to a non-empty list, and now covers a note with extra tags, no match, and newest-first order. **R-16:** absent and empty mean no filter. **R-17:** case. **R-18:** spaces kept (a positive case). **R-19:** `a,` matches a note carrying `a` and `""` (a positive case). **R-20:** repeated parameters and repeated tags. The 1000-parameter cut is recorded under §6.2 as observed and not promised. §5.3 step 3 updated. |
| 3. The freeze as testable requirements | The old R-23 to R-25 are split into **R-40 to R-53**. Omitted tags R-41; exact text R-42; 400 before tags R-43; tag coercion R-44; extra fields and id R-45; empty and full list R-46; fresh instance R-47; string or null tags → 500, status only R-48; `?tags[toString]=x` → 500 R-49; `?tags[x]=1` → `[]` R-50; over 102,400 bytes → 413 R-51; X-Powered-By R-52; other tests unmodified R-53. DELETE's `Number()` id is **R-13**. §5.3 steps 1 and 3 now state only the observed examples. No new threshold is introduced. |
| 4. Open share management | **R-22**: POST share → 201 and DELETE share → 204 with no key, with the key set and with it unset. It cites D-3, and is marked subject to the unreviewed A-5. §2 and §5 updated. |
| 5. Token lifetime and isolation (D-5 narrowed) | **R-29:** revoking one link leaves another live. **R-30:** deleting one note leaves another note's link live. **R-31:** a forced collision draws again (an injected source, or code review). **R-32.2:** restart, then a reused id, then share: the old token gives 404. **R-27:** the same url on a second POST. The narrowed "never again" wording is in §6.3 (after R-32), §5.4 and §17. No persistence design. |
| 6. Errors on the three new routes | **R-37:** undecodable paths on all three routes. **R-38:** errors injected inside each handler give 404 `{"error":"not found"}` with no stack, and the D-13 headers on `/share/` only; R-38.4 shows the old routes keep their 500. **R-39:** a route-inventory review, `PUT /share/T` → 404 as the router answers today, and "removes none". |
| 7. Should is built | The §6 "Priorities" paragraph says so; the glossary entry "Must / Should / Later" and the TRACE header say it too. The labels are kept. |
| 8. Later criteria | All are marked *(illustrative)* and decision-dependent. The old R-28 is split into **R-57/R-58/R-59** (listing, creating notes, links). The old R-31 is split into **R-62/R-63** (store, list). R-67 now requires an absolute URL. |
| 9. Givens, whens and wording | Every criterion now states the server state, notes and links, the request, and the exact status or body. **R-36** is titled "Share responses carry no-store, no-referrer and noindex directives". **R-10.1:** the warning on stderr, the listen line on stdout (`console.log`). **§2:** any caller holding the matching key can delete; roles overlap; the boundary is an assumption outside the app (A-5, unreviewed). **R-35.2:** `T` is a live token that contains a letter. |
| 10. Bundles | The old R-1.2 is now **R-2**. The old R-4 is now **R-7/R-8/R-9**. The old R-16 is now **R-33/R-34**. The old R-26 is now **R-54/R-55**. The old R-25 is now R-48 to R-53. TRACE has one row each, and the counts are updated. |

**Old to new ids**, for anyone reading the earlier checks:

| Old | New |
|---|---|
| R-1 | R-1, R-2 |
| R-2 | R-3 |
| R-3 | R-4, R-5, R-6 |
| R-4 | R-7, R-8, R-9 |
| R-5 | R-10 |
| R-6 | R-11, R-12 |
| R-7 | R-14 |
| R-8 | R-15 |
| R-9 | R-16 to R-20 |
| R-10 | R-21, R-22 |
| R-11 | R-23 |
| R-12 | R-24 |
| R-13 | R-25 |
| R-14 | R-26 |
| R-15 | R-27, R-28 |
| R-16 | R-33, R-34 |
| R-17 | R-30 |
| R-18 | R-35 |
| R-19 | R-36 |
| R-20 | R-37, R-38 |
| R-21 | R-32 |
| R-22 | R-39 |
| R-23 | R-40 to R-45 |
| R-24 | R-46, R-47 |
| R-25 | R-48 to R-53 |
| R-26 | R-54, R-55 |
| R-27 to R-35 (Later) | R-56 to R-67 |

R-13 (DELETE's `Number()`), R-29 and R-31 are new.

**Assumed in this round (inference).**
- **R-5.3 (`k, k` single header → 204)** follows from D-2's exact match. No entry states it as a case; it is the control the ruling's case implies.
- **R-38's fault injection.** The test makes the lookup, creation or revocation throw. How it does so is left to the Builder.
- **R-31.2 and R-39.1 are code-review criteria**, used where behaviour cannot be forced through the API.
- **Must / Should.** I kept the cut as before: the core of each change plus create and list. Text validation (R-43) is Must because the old R-23 carried it. Every Should is built (ruling item 7), so the cut affects ordering only.

**Not done.** Sections outside 2, 4, 5, 6 and 17 were not touched. No entry was changed. No product code, no fetch, no `gh` or push.

## Fix round 2 (2026-12-11, the last)

**Base.** I started from the records copies of `SPEC.md` and `TRACE.md` at `f2430b4`. They hold my round 1 plus S5's §7–§9.

**Read, all read-only:**
- the ruling `tsf/checks/S4/supervisor-ruling-2.md` at `f2430b4`;
- the supervisor's addendum (a)–(e) and the entries at `fd37180`: D-1 (warning reworded), D-5, D-13 (headers before routing), D-16 (wording), D-17 (new), A-4 (narrowed).

**What changed.**
- Only SPEC §4, §5, §6, §17 and `TRACE.md`. §2 needed nothing.
- §1 is byte-identical to my previous commit, and §7–§16 are byte-identical to records `f2430b4` (both checked with `diff`).

| Item | Applied |
|---|---|
| 1. D-5 as now worded | "Never works again" is removed from §5.4, §6.3 (after R-32) and §17 (Revoke). The replacement says: live tokens only; a revoked token is removed and not remembered; it could work again only if the same 256-bit value were drawn again, in the same process or after a restart, which is negligible, not zero. R-31 now says "currently live", quotes D-5's current wording, and says the redraw applies to live tokens only. IN-5 is reworded. |
| 2. D-16 | §5.2 step 1 now names the unusable key, and the warning applies to it too. **New R-68** (key `" k"`) and **R-69** (key `"café"`), Must, one criterion each: the warning line on stderr, and `DELETE` with any header (including the matching-looking one, and no header) gives 401 with nothing deleted. R-6.1 step 1 includes D-16. IN-2 is updated. Two new TRACE rows. The ids are appended, so no other id moved. |
| 3. Self-contained criteria | R-14.2, R-15.2, R-15.3, R-16.2, R-17.1, R-20.2, R-39.3, R-43.2–R-43.4, R-47.2 and R-48.2 now each state their own server, notes, links and request. The list results in R-15 to R-20 name ids, in order. R-36.2, R-37.1 and R-38.1 spell the three headers out, instead of "the R-36 headers". R-38.2 and R-38.3 say that no D-13 headers are required on the `/notes/:id/share` routes (D-14). R-48.1, R-48.2 and R-49.1 say "Only the status is asserted (D-15)". |
| (a) D-1 line reworded | It is now quoted, at both places it was quoted before (§5.2 step 1 and R-10.1), and in R-68.1 and R-69.1: `notely: WORKSPACE_KEY is not set or is not usable (no leading or trailing spaces, printable ASCII only); deleting notes is disabled`. |
| (b) D-13 before routing | **New R-36.3** (`HEAD /share/T` → 200, empty body, the three headers) and **R-36.4** (`OPTIONS /share/T` → 200, `Allow: GET,HEAD`, the three headers). R-39.2 (`PUT /share/T` → 404) now carries the headers too. TRACE R-36 and R-39 are updated. |
| (c) D-16 wording | §5.2 step 1 and R-69's title now say "does not match for any normal client", not "never". |
| (d) D-17 | A single statement in §5.2 step 5: no lockout, no rate limit, no log of failed attempts; the key's strength is the operator's choice, with the advice in section 16. Also in IN-2. No new requirement. |
| (e) "stays dead" | R-28's title and §5.3 step 7 now use D-5's wording. TRACE R-28 is updated. |

**Counts.** 69 requirements: Must 20, Should 37, Later 12. TRACE has 69 rows.

**Assumed.** R-68.1 sends `X-Workspace-Key: k` and `X-Workspace-Key:  k` to show that even the trimmed form cannot delete. R-69.1 sends `café` as UTF-8, and `cafe`. Both follow D-16 directly; neither is a new rule.

**Not done.** No section outside §4, §5, §6 and §17 was touched. No entry was changed. No product code; no `gh`, push or fetch.
