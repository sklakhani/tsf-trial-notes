# ASSUMPTIONS.md — every fact taken as true without the user confirming it

One entry per assumption, A-1, A-2, ... Each stands alone. The first assumption, A-1, is what this run is for; it is settled in S1 after the drift audit.

Format (TSF 0.6.1, section 5):

```
## A-<n>   <date and time>   <run and stage>
About / Why it matters / Options / Chosen / Why / Recommended / If wrong / Consultant / Affects / Whose call / Reviewed / Applied
```

## A-1   2026-12-10 (UTC evening)   run 1, S1   — URGENT
About: What this cycle of the factory is for. The repo holds a working notes product, and nothing in it says what should be done next: no request, no roadmap, no issue (issues could not be read; the user says there are none). The factory's instructions (TSF 0.6.1, section 5, "What this run is for") give the default reading in that case: "close the difference between what the documents describe and what the code does, and build what the documents list as not yet built." Here `README.md:3` makes `docs/` the source of truth, so closing the difference means changing the code. That reading is a guess at intent, not something the user wrote.
Why it matters: Everything the specification will contain follows from it. Under the default reading the next version would (1) add the `X-Workspace-Key` check to deleting a note, so a missing or wrong key gets 401 and deletes nothing; (2) change the tag filter from "any listed tag" to "every listed tag"; (3) build public share links (F3). Under another reading, some or none of that is built, or the documents change instead.
Options:
  1. **Make the code match the documents.** Close the two drifts in favour of `docs/product.md` (key on DELETE; AND match on tags). F3 stays planned.
  2. **Make the documents match the code.** Rewrite `docs/product.md` (and `README.md` where needed) to describe what the code does today: DELETE needs no key, the filter is OR. Nothing in the product changes.
  3. **Build only what the documents list as not yet built.** Build F3 (public share links). Leave the two drifts as they are.
  4. **Something else, which the user names** (for example 1 and 3 together, or any part of them).
Chosen: **None.** The spec run stops here and drafts no specification until the user chooses (TSF section 5: the audit shows the default reading is unsafe to carry on under).
Why: The drift audit (`tsf/spec/DRIFT.md`, rows D06, D08, D10–D12, C02–C04) shows two of the three conditions under which the factory must not carry on under its own guess:
  - **The drift looks intentional.** The product commit says "Deliberate state for the TSF maiden trial" and names both drifts (commit `6483897`, body; DRIFT rows C02–C04). The code itself comments the OR match: `// NOTE: matches notes carrying ANY wanted tag` (`src/server.js:23`).
  - **It lies on a keys and permissions path.** The largest gap is the workspace key that guards deleting notes (`docs/product.md:8`; DRIFT row D06). The unbuilt F3 would publish note content to anyone holding a link (DRIFT rows D10–D12).
  The third condition does not hold: which side wins is clear, because `README.md:3` says "`docs/` is the source of truth for product behaviour." So the factory knows *which way* each gap would close, but not *whether* the user wants any of them closed now.
Recommended: **Options 1 and 3 together** (option 4, worded "make the code match `docs/product.md`, and build F3"). It is the reading the repo's own declaration supports (`README.md:3`), it closes a gap that today lets anyone delete any note without a key, and the commit message describes the code, not the documents, as the side that drifted ("docs require X-Workspace-Key on DELETE; code does not check it"). Risk of this choice: it makes the product refuse deletes for anyone without the key, which changes behaviour for whoever uses it today, and F3 adds a way to publish notes; both get their own decisions in the specification (what happens when `WORKSPACE_KEY` is unset; who may create a share link; how tokens are made). Risk of the alternatives: option 2 writes the absence of a delete guard into the product's own documents; option 3 alone builds a publishing feature on a product whose delete has no guard.
If wrong: Nothing has been built, so a wrong choice here costs only a later specification redone. Once built, reversing option 1 means removing a key check (easy in code; any client that learned to send the key keeps working). Reversing F3 means withdrawing links people may have shared (links stop working; cannot be recalled from whoever saw them).
Consultant: not consulted: the consultant is first called after the intent is settled (S2), and S2 does not run until this choice is made.
Affects: the whole specification (every stage S2–S10 runs under this choice); DRIFT rows D06, D08, D10–D12, M08 (README "no secrets"); B14 (no authentication on reading or creating notes) becomes a scope question under any option.
Whose call: user (scope: what is in and out, and anything that removes what the product does today).
Reviewed: 2026-12-10T23:10Z, run 2 (review): chosen — **options 1 and 3 together**, the recommended option. The user's words, received through the agent channel as an operator message: "A-1: the recommended choice, options 1 and 3 together, in the wording of A-1 in tsf/ASSUMPTIONS.md. Make the code match docs/product.md: deleting a note needs the X-Workspace-Key header and returns 401 without it or with a wrong one; the tag filter matches notes that carry every listed tag. And build F3, the public share links. Nothing else changes: the other behaviours stay as the code has them for now, and the specification will decide the details I have not." (Also recorded in `tsf/source/2026-12-10-run2-A1-answer.md`.)
Applied: r2 (run 3): the specification is built under it, and records it in section 1

## A-2   2026-12-10T23:50Z   run 3, S2
About: Who notely is for. The input names no person or customer. It says "A tiny notes SaaS" (README.md:3) and "Notely stores short notes for one workspace" (docs/product.md:3).
Why it matters: The roles in the specification (section 2), and so who may do what (section 7), follow from it.
Options: 1. Three kinds of caller: anyone who can reach the server (creates and lists notes, as today); the operator, who runs the server and holds `WORKSPACE_KEY`, the only one who may delete; and a reader outside the workspace, who holds a share link and nothing else. 2. A named customer group with accounts (not in the input).
Chosen: Option 1.
Why: It is all the input implies. One workspace (docs/product.md:3), one key (docs/product.md:8), "Public share links" (docs/product.md:14). No document or code mentions accounts or sign-in (tsf/spec/DRIFT.md:195), and the user froze everything outside the three changes (tsf/source/2026-12-10-run2-A1-answer.md:12).
Recommended: Option 1. If the people you mean are more specific, saying so changes only the wording of sections 1 and 2, unless it brings accounts, which would be a new scope.
If wrong: Nothing is built yet. A different audience mostly changes wording. Accounts would be a new cycle.
Consultant: not raised by the S2 consultant.
Affects: SPEC sections 1, 2, 7; R-roles; every requirement naming a caller.
Whose call: supervisor (moved from user on 2026-12-11 after the S10 consultant: the three roles are a model inferred from the routes, not a claim about your audience. If the people you mean are specific, or need accounts, tell us; that would be your call. tsf/checks/S10/consultant/report.md)
Reviewed: 2026-12-12T03:00Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## A-3   2026-12-10T23:50Z   run 3, S2
About: How far "Nothing else changes" reaches. The user said: "Nothing else changes: the other behaviours stay as the code has them for now, and the specification will decide the details I have not." (tsf/source/2026-12-10-run2-A1-answer.md:12). The specification reads that as a freeze: everything the code does today that the three changes do not need to touch stays as it is. That includes three known weaknesses the audit found: a malformed `tags` value returns a 500 page with server paths and stack frames (DRIFT B05); creating and listing notes need no key, so anyone who reaches the server can read every note (DRIFT B14); and responses carry `X-Powered-By: Express` (DRIFT B13). S3 found a fourth on the very line the AND change edits. `GET /notes?tags[toString]=x` returns 500 with a stack and absolute paths, because `String(req.query.tags)` throws (src/server.js:22; run on the unchanged server, tsf/checks/S3/opus/research-b.md:323, 382). It also found a fifth: more than 1000 repeated `tags` parameters are silently cut to 1000, and under AND that widens the result (research-b.md:387). Both are kept under the freeze unless you say otherwise. The Builder of the AND change must keep the same parsing, the throw included, and must not fix it silently.
Why it matters: Share links add a public way in. The freeze keeps those weaknesses as they are. Fixing them would be new scope.
Options: 1. Freeze as said: those behaviours stay, recorded as risks and listed as Later. 1a. As 1, but a single error handler for the whole app answers every error without a stack page (D-14 option B): it fixes B05's stack leak everywhere, and changes the error pages of every old route. 2. Also fix B05 and its query twin (return 400 for a malformed `tags` in the body or the query, without the stack): one small Should requirement. 3. Also put the key on creating and listing notes: a large change to how the product is used.
Chosen: Option 1.
Why: It is the user's explicit word ("Nothing else changes", A1:12). Silence never specifies a removal, and the factory does not widen scope on its own.
Recommended: Option 1, with B05 offered as the first Later item. Risk of option 1: a malformed request keeps showing server paths, which matters more once the server is reachable by people holding share links. Risk of option 2: a small change beyond what you asked for. Risk of option 3: it breaks every client that creates or lists notes today.
If wrong: Easy to undo either way before the build. After it, B05 is a one-ticket fix.
Consultant: agreed these must be stated as accepted limitations or put to you (tsf/checks/consultant/S2-report.md, the sixth finding), and added a further one: the store has no size limit and `GET /notes` returns everything.
Affects: SPEC sections 4 (scope: Later), 14 (risks); DRIFT rows B05, B13, B14, B01–B18 generally.
Whose call: user (scope)
Reviewed: 2026-12-12T02:53Z (run 5, REVIEW 1 of 3): changed to option 2. The user's words: "OPERATOR MESSAGE. Your last turn was waiting on an option picker. This run is headless: nobody can see or answer a picker, so I stopped that turn to deliver my answer, which was queued behind it. My answer to REVIEW 1 of 3 (A-3) is option 2, as in my message just before this one: also fix the malformed tags 500; a malformed tags value in the body or in the query returns 400 with no stack and no server paths; a Should requirement; every other old route and behaviour stays as the code has it." (The "message just before this one" did not reach the supervisor; this message is the answer as received.)
Applied: not yet

## A-4   2026-12-10T23:50Z   run 3, S2
About: Where share links live. Notes are kept in memory and lost on restart (README.md:11: "No database: in-memory store, resets on restart."). The specification assumes share links are kept the same way, and lost on restart with the notes.
Why it matters: A share link sent to someone stops working after any restart. That is already true of the note it points to.
Options: 1. In memory, lost on restart. 2. A store that survives restarts (a database: new scope, and README says there is none).
Chosen: Option 1. Tokens live in the same process memory as the notes and die with it; deleting a note revokes its link (D-8). So an old token can reach a different note only if the same 256-bit value is drawn again: negligible, not zero (D-5), even though note ids start again at 1 after a restart (DRIFT B09). (Narrowed 2026-12-11 after Opus's S5 check, N-1, to agree with D-5.) One server process only: a second process would have its own notes and links (a stated limit).
Why: README.md:11, and the freeze (A-3). The S2 consultant asked for the restart and id-reuse case to be explicit (tsf/checks/consultant/S2-report.md).
Recommended: Option 1.
If wrong: Persistence would be a new cycle (a database for notes as well).
Consultant: raised the restart, id reuse and multi-process cases; included above.
Affects: SPEC sections 8, 12, 14; the share-link requirements.
Whose call: supervisor
Reviewed: 2026-12-12T03:00Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet

## A-5   2026-12-11T00:10Z   run 3, S2   — URGENT
About: Who can reach the server, now that it will hand out public links. Today anyone who can reach the server can list every note (`GET /notes` needs no key; DRIFT B14), and the user asked that this stay as it is (A-3). A share link only means something if the people it is sent to cannot also call `GET /notes`. The specification assumes the operator puts the server where only the workspace's own people reach it, and exposes to the public only `GET /share/<token>` (for example through a reverse proxy that forwards that one path). The same boundary is assumed to serve the public over HTTPS: the server itself speaks plain HTTP (src/server.js:41), and both secrets travel in the request, the key in a header and the token in the path. So without HTTPS, anyone on the network path can read them (raised by s5check, tsf/checks/S5/s5check/key.md, 2026-12-11). The factory does not build or configure any of that: it is a written step for the operator.
Why it matters: Without that boundary, sending someone a share link to one note gives them the address of a server from which they can read every note. The token would protect nothing.
Options: 1. Keep the API as it is (the freeze) and require the boundary: only `GET /share/<token>` reachable from outside; the specification states the limit plainly and gives the operator the steps. 2. Put the workspace key on listing and creating notes too, so the token is the only thing an outsider can use: protects the notes in the code itself, but changes how every current client creates and lists notes (beyond "Nothing else changes"). 3. Accept that everything on the server is public to whoever reaches it, and share links are a convenience, not a protection.
Chosen: Option 1.
Why: It respects the user's freeze (tsf/source/2026-12-10-run2-A1-answer.md:12) and the S2 consultant recommended it "for the stated scope, contingent on an actual enforceable boundary" (tsf/checks/consultant/S2-report.md). Where the server runs is a fact only the user has.
Recommended: Option 1, if the server is (or will be) behind something you control. Option 2 if it is or will be directly on the internet: then option 1's protection does not exist, and option 2 is the only one the code can enforce. Risk of 1: security rests on configuration outside this repo, which the factory cannot check. Risk of 2: every client must start sending the key to create or list. Risk of 3: any share link exposes the whole workspace.
If wrong: Before the build, choosing 2 adds two requirements and changes the existing tests for creating and listing. After the build, 2 is one more ticket.
Consultant: raised it as a Blocker and proposed options 1 and 2 (tsf/checks/consultant/S2-report.md).
Affects: SPEC sections 2, 3, 4, 7, 11, 12, 14, 16 (what only the user can do); every share-link requirement; DRIFT B14, B15. Under option 2 these change: R-21.1, R-22, R-40.1, R-46 and R-53 (the existing create-and-list test sends no key), section 7.2, and the wording of section 3's change 5 (raised by the S9 re-read panel, skeptic S-1).
Whose call: user (scope, and a fact only the user has: where the server runs)
Reviewed: 2026-12-12T02:30:00Z (run 4, REVIEW 2 of 5): kept, option 1. The user's words: "OPERATOR MESSAGE. REVIEW 2 of 5, A-5: option 1. The server is, and will be, behind a boundary I control; only GET /share/<token> is exposed to the public, over HTTPS. Keep the API as it is and keep the specification as it stands. Record this word for word."
Applied: nothing to apply (r2 already says option 1)

## A-6   2026-12-11T00:30Z   run 3, S3
About: The platform the product runs on. The repo pins Node 22 (CI `node-version: "22"`; the machine has v22.24.0, RULES §5.2) and Express 4.22.3 (package-lock.json). S3 found that Node 22 is in "Maintenance LTS" and reaches end of life on 2027-04-30, about four and a half months from now (fetched; tsf/checks/S3/opus/research-b.md:91–105). Express 4 is still supported, and 4.22.3 is the latest 4.x (research-b.md:547–553). No locked package has a known advisory today (research-b.md, finding 14). The specification assumes the stack stays as it is for this cycle.
Why it matters: After 2027-04-30, Node 22 gets no security fixes. Moving to a newer Node is a change the user did not ask for.
Options: 1. Keep Node 22 and Express 4 this cycle; record the end of life as a risk, with a Later item to move to the next LTS. 2. Move to a newer Node in this cycle.
Chosen: 1.
Why: The freeze (A-3), and RULES rule 17 (no dependency or platform change that the plan does not name).
Recommended: 1.
If wrong: Moving Node is a CI change and a re-test, a ticket of its own.
Consultant: not consulted.
Affects: SPEC 12, 13, 14, 16.
Whose call: supervisor
Reviewed: 2026-12-12T03:00Z (run 5, REVIEW 2 of 3): kept; the user accepted the rest as recommended, word for word in tsf/source/2026-12-12-run5-review.md
Applied: not yet
