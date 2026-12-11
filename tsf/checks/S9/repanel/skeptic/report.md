# S9 re-panel: skeptic seat

Seat: 3-21-repanel-skeptic. Lens: SKEPTIC. Worktree at records commit `434111b366698a47a58a88a1b084357587fd860a`.

## What I read, ran and did not read

- **Read whole:** `tsf/spec/SPEC.md` (1096 lines, in four untruncated chunks), `tsf/spec/TRACE.md`, `README.md`, `docs/product.md`, the message of commit `6483897`, `tsf/source/2026-12-10-run2-A1-answer.md`, `src/server.js`, `test/notes.test.js`, `package.json`, `.github/workflows/ci.yml`, `tsf/RULES.md`.
- **Read to follow a citation:** D-1, D-3, D-4, D-5, D-6, D-13, D-14, D-15, D-16, D-17, D-23, D-24, D-25, D-26 in `tsf/DECISIONS.md`; A-3, A-4, A-5, A-6 in `tsf/ASSUMPTIONS.md`. Nothing else in those files.
- **Not read:** `tsf/spec/DRIFT.md` and `tsf/spec/RESEARCH.md` as wholes (I grepped DRIFT for `D07a` only); D-2, D-7 to D-12, D-18 to D-22; `package-lock.json`; anything under `tsf/checks/` other than writing this file.
- **Ran:** only reading commands (`cat`, `sed`, `grep`, `wc`, `git log`, `git show -s`). I ran no product code, no test and no npm command. **Every finding below is reasoned from the text, not run.** The counts in TRACE (Must 20, Should 39, Later 12) I checked by `grep -c`: they match.

## Verdict in one paragraph

The user asked for three small changes to a 42-line fixture: put the key on delete, make the tag filter AND, and build F3 (A1:12). This specification answers that with 71 requirements, about 150 criteria, 26 decisions and 6 assumptions. It is careful and mostly consistent. But it is **much larger than the stated problem**. A large share of it pins today's defects in place with new tests, or writes details the factory chose into the user's source-of-truth document. **One question that only the user can answer, A-5, decides whether F3 is safe to ship at all, and it is still unreviewed.** I found one Blocker (A-5 at the gate), one direct contradiction between §15 and §6 (Major), and a set of scope and alternatives findings. None of these needs a rewrite. Most need a user answer or a deletion.

## Findings

### Blocker

**S-1 (Blocker). F3 is built and marked "(built)" while the one fact that makes it safe is an unreviewed, URGENT user call.** SPEC §2 lines 33–36, §7.2 line 579, §14 rows 1 and 5, §16 step 1; A-5 ("Reviewed: not yet"; "Whose call: user (scope, and a fact only the user has: where the server runs)").
- The share token protects a note only if the link holder cannot also call the open `GET /notes`. The specification says so itself (§5.2 step 2, "*Fails:* … The token then protects nothing").
- Whether that holds depends on where the server runs. A-5 says the user alone knows this.
- If A-5 resolves to option 2, these all change: R-21.1 (a Must that asserts "no `X-Workspace-Key`"), R-22, R-40.1 and R-46 (Musts that assert "no header"), and R-53. R-53 requires the existing `create and list notes` test to pass unmodified, but that test sends no key.
- Section 3's change 4 also flips the source-of-truth heading to "F3 … (built)" in either case.
- The specification is honest about this. It cannot, though, be built right for an unknown deployment: if the server is directly reachable, F3 as specified gives every link recipient the whole workspace.
- **Why Blocker:** for one of the two possible answers, the product will be built wrong. The answer is a fact, not something the factory can decide. The fix is not an edit to the specification. It is A-5 answered before the gate, or an explicit user statement that the build may go ahead under option 1 with option 2 as a follow-up ticket.

### Major

**S-2 (Major). §15.2 contradicts R-70 on `POST /notes/1/share`.** SPEC line 964 (§15.2, row R-36.5) says: "Also check `/sharex`, GET `/notes`, and POST `/notes/1/share` carry none of the three headers." R-70.1 and R-70.2 (lines 458–460), D-24, and section 3's change 5 (line 91) require that answer to carry `Cache-Control: no-store`. A tester who follows §15.2 writes a test that fails R-70. Line 253 ("section 6 governs") resolves it on paper, so this is not a Blocker. The row is still wrong, and someone has to notice before they can follow the rule.

**S-3 (Major). Scope far beyond the request: about half the requirements are not one of the three changes.** SPEC §4.1 IN-2, IN-5, IN-8; §6 Priorities (lines 238–241); TRACE.
- **The user's words.** A1:12 asks for three behaviours. "Nothing else changes … the specification will decide the details I have not" delegates the *details of those three*. It does not ask for new obligations.
- **The freeze turned into pinning tests.** IN-8 and R-40 to R-53 (14 requirements, 9 of them Should) turn "Nothing else changes" into new tests for today's incidental behaviour. These include:
  - 500 answers (R-48, R-49);
  - `?tags[x]=1` returning `[]` (R-50);
  - the 413 limit (R-51);
  - `X-Powered-By` (R-52).

  Keeping a behaviour does not require pinning it. A test that asserts a 500 makes the defect a contract. D-15's status-only assertion softens this but does not remove it. The user said "for now", which points the other way.
- **"Should" means "Must" here.** "Should … is required this cycle, not optional" (line 240). The Should column therefore cannot be used to cut scope, and the 39 Shoulds are all mandatory. A reader who knows RFC 2119 will read them as optional.
- **Gold-plating for events that will not happen.** R-31 adds a live-collision redraw, an injectable random source and two criteria to guard a 2⁻²⁵⁶ event. The same probability for revoked tokens is deliberately left unguarded (D-5). The "negligible, not zero" caveat appears 9 times, once in the user's document (line 91).
- **Out of proportion to the input.** The input calls notely a "trial fixture" (README.md:1; commit `6483897`, "Deliberate state for the TSF maiden trial"). Yet §§9, 12 (law, licence), 14 (licence and legal rows) and 16 (steps 5 and 7) give it production-operator duties. §1 quotes "A tiny notes SaaS" from line 3 but not the title on line 1.
- **The smallest version that meets A1:12:**
  - the key guard (fail closed, 401, digest compare);
  - `every` for `some`;
  - three routes over a `Map`, `randomBytes(32)` in base64url, revoked when the note is deleted;
  - 404 JSON;
  - `no-store` on the share route;
  - about 15 tests.

  That is roughly a third of what is specified.

**S-4 (Major). Unreviewed factory choices go into the user's source of truth.** SPEC §3 changes 2, 3 and 5 (lines 70–91); D-11 and D-26; RULES rule 13.
- `README.md:3` makes `docs/` the source of truth. Changes 2 and 5 write these into it as product behaviour:
  - the D-16 printable-ASCII key rule;
  - the D-12 challenge `WWW-Authenticate: Workspace-Key realm="notely"` (an invented scheme);
  - D-13's three headers;
  - D-24;
  - D-5's one-link rule;
  - A-5's boundary ("exposes only `GET` and `HEAD`").
- D-13, D-14, D-16, D-17, D-23 and D-24 are all "Reviewed: not yet" with "Whose call: supervisor", and A-5 is the user's unreviewed call.
- Once these sit in `docs/`, a later change becomes a "drift from the source of truth" rather than a free choice. Rule 13 forbids presenting an invention as the user's wish, and an unreviewed decision copied into the user's own document reads as exactly that.
- Change 3 also enshrines the `?tags=a,` quirk (S-5) as documented behaviour.

**S-5 (Major). "Read the tag list as today" is not neutral once the filter is AND.** D-9; R-18, R-19; §3 change 3; OUT-7.
- Under today's OR, a trailing comma or a space after a comma does no harm: `?tags=a,` and `?tags=a, b` still return the `a` notes.
- Under AND, `?tags=a,` returns only notes that also carry the empty tag (almost none), and `?tags=a, b` requires the tag `" b"`.
- So keeping the parser byte-for-byte changes what common client spellings return, from "the `a` notes" to "nothing".
- D-9 rejected trimming as "a second change", but the AND change has already changed what these inputs mean. Keeping today's parsing is itself a choice the user has not seen. It is a PRODUCT question (Q-P3), and the answer should come before it is written into `docs/` (S-4).

**S-6 (Major). `docs/product.md:16` "no other routes exposed" is read in its weaker sense, and the reading is not named as an interpretation.** R-39 (line 450); §5.4 step 3; §7.2.
- The natural reading of "`GET /share/:token` returns the note read-only, no other routes exposed" is about the link holder: holding a link exposes nothing else.
- R-39 reads it as "the feature adds no routes". The stronger property is then left to an operator boundary the app does not build (A-5, OUT-4).
- This cycle exists to make the code match `docs/` (A1:12). The specification should say plainly that the code does not provide the stronger reading, and put that reading to the user (Q-P2). It should not leave it implied through A-5.

**S-7 (Major). A cascade of four decisions follows from keeping stack pages on the old routes. The simpler alternative was rejected only by a strict reading of the freeze and never put to the user.**
- **The chain:** D-14 (no stack on new paths) → D-21 (share sub-router before the parser) → D-22 (malformed wrong-method edge) → D-23 (skip the parser under `/share/`). It needed experiments x9, x10 and x12.
- **The surprising edges it leaves (§5.3 step 4, §13.2):**
  - `PUT /notes/1/share` with a bad body answers 400 with a stack;
  - `PUT /notes/%E0%A4%A/share` answers 404 JSON;
  - `/share/` and `/share/T/x` answer Express's HTML 404, while an unknown token gets JSON. That contradicts §5.4 step 2, "one answer for every link that does not work".
- **The rejected alternative:** D-14 option B, a global error handler without stacks. It would remove D-21's ordering constraint, D-22, D-23, R-38.4 and the stack caveats in §8.2. It was rejected because it "changes every route (beyond the freeze)".
- Whether the user regards a stack page as a behaviour worth keeping is the user's call, not the freeze's (Q-P6).

**S-8 (Major). Startup testing is over-engineered, and a simpler alternative was not considered.** D-25 offers only these options:
- A, a port range 4301–4309 with an `EADDRINUSE` retry, serial, in one file;
- B, change the listen line;
- C, fixed ports.

Not considered:
- **The request checks can run in process.** Only the stdout and stderr checks need a spawned process. The request parts of R-9.1, R-68.1 and R-69.1 can run with `makeApp`, as R-14.5 already does for `" k"`.
- **The output checks need no known port.** With `PORT=0` the line reads `notely on :0`, which satisfies R-10.1's "`notely on :p`" literally, and no request is sent.

That would remove the port range, the retry logic, the serial-file constraint, §13.5's port paragraph and D-25 itself (Q-T2).

**S-9 (Major). Test-only hooks enlarge `makeApp`'s interface.** §13.2 lines 705–711; §13.4 rows on fault injection; D-20.
- `linkStore` and `randomBytes` exist mainly so that R-28.1, R-31.1, R-32.2 and R-38.1 to R-38.3 can be tested.
- R-38's handler throws inject faults that the synchronous `Map` code cannot produce in practice. §13.2 itself says "If an injected store throws partway, no claim of consistency is made".
- The real error path, decode errors, needs no injection. B18 ("`makeApp` takes options") is a change to built behaviour justified only by these tests and the key option.
- Not considered: only `workspaceKey` as an option; R-31 and R-38.1 to R-38.3 dropped or made review-only (Q-T3).

**S-10 (Major). Two operational risks are stated but have no answer, and no alternative was offered.** §5.2 steps 4–5, §8.3, §16 step 4.
- **Rotating the key destroys the data.** Rotation requires a restart, which empties all notes and links. An operator with a leaked key must choose between data loss and continued exposure.
- **This cycle's own rollout erases the data.** Deploying this version restarts the process and loses every note. §16 step 4 says "save what you need from `GET /notes`", but no route can restore the notes: `POST /notes` reassigns ids, and links cannot come back.
- Each is recorded with "User/operator decides", but no option is offered (for example re-reading the key without a restart). The user should see these as decisions, not footnotes (Q-P5).

### Nit

**S-11 (Nit). The public methods at the boundary are inconsistent.**
- `GET` only: §5.2 step 2 (line 153), §7.2 (line 579), §17 "Boundary" (line 1086).
- `GET` and `HEAD`: §3 change 5 (line 91), §16 step 2 (line 1063).

The operator's configuration depends on which one is meant.

**S-12 (Nit). R-21.1 (Must) duplicates R-22.1 (Should) word for word in effect, and puts D-3 (which depends on A-5) into a Must.** Lines 367, 370. Under A-5 option 2, a Must breaks, not only the Should written to absorb that.

**S-13 (Nit). Section 3 anchors the docs insertions by baseline line numbers, but D-26 lands them in separate, sequential tickets.**
- After change 2 inserts a line after line 8, "after line 12" (change 3) and "after line 17" (change 5) no longer point at the intended lines.
- The parenthetical anchors ("the AND rule", "the three F3 bullets") save it.
- R-54.1's "word for word" diff is still harder to check.

**S-14 (Nit). Implementation jargon in the user's document.** Change 2: "every delete that reaches the route"; change 5: "could only come back if the same random value were drawn again".

**S-15 (Nit). `README.md`'s Run block is not updated.**
- Change 1 edits only line 11. The block (lines 6–9) still shows `npm start` without `WORKSPACE_KEY`.
- An operator following README gets a server with deletes disabled and a warning.

**S-16 (Nit). Citations disagree.** R-41 cites "DRIFT D07a" in §6 (line 472), but TRACE gives "A1:12; src/server.js:10; A-3". R-6 is a Must for an implementation technique (SHA-256 plus `timingSafeEqual`), checked by review only. The user asked for the observable 401.

**S-17 (Nit). §15.2's R-37 row asks for a test of `PUT /notes/%E0%A4%A/share` "recorded under R-37/R-39".** This is D-22's edge, which has no criterion id of its own, so TRACE cannot point at it cleanly.

## Alternatives not considered (or not put to the user)

1. Keep frozen behaviour by **not touching it**, without new pinning tests (S-3).
2. **A global no-stack error handler** (D-14 B) offered to the user as a product choice, not ruled out by the freeze (S-7).
3. **Trimming and dropping empty pieces** in `?tags=`, now that AND changes what they mean (S-5; D-9 B is recorded, but on a premise that the AND change no longer supports).
4. **In-process tests plus `PORT=0`** for startup (S-8).
5. **`workspaceKey` as the only `makeApp` option** (S-9).
6. **Reloading the key without a restart**, or an export and import route to survive the rollout (S-10).
7. **Docs changes limited to what the user decided** (the key, AND, F3 built), with factory details kept in the specification until reviewed (S-4).

## Questions I would need answered before building

**PRODUCT**
- **Q-P1.** A-5: where will the server run? Is there, or will there be, a boundary that exposes only `/share/<token>` publicly? Option 1, 2 or 3? (S-1)
- **Q-P2.** Does "no other routes exposed" (`docs/product.md:16`) mean that a link holder can reach nothing else, which the code would then have to guarantee, or only that the feature adds no routes? (S-6)
- **Q-P3.** Under AND, should `?tags=a,` and `?tags=a, b` keep today's literal reading (and so return almost nothing), or should pieces be trimmed and empties dropped? (S-5)
- **Q-P4.** Do you want today's defects (500 on a malformed `tags`, `X-Powered-By`, `?tags[x]=1` returning `[]`) **pinned by new tests**, or simply left untouched? (S-3)
- **Q-P5.** Is it acceptable that deploying this version, and every later key rotation, erases all notes and links? Do you want key rotation without a restart, or a way to carry notes across? (S-10)
- **Q-P6.** May the server stop showing stack pages on **all** routes (one global handler), or must the old routes keep them "for now"? (S-7)
- **Q-P7.** Should the factory's detailed choices (the key format, the challenge header, the share headers, one link per note, the boundary wording) go into `docs/product.md` now, or only after you have reviewed them? (S-4)
- **Q-P8.** Is notely a product that will be deployed, or a trial fixture? This decides whether §§8–9, 12, 14 and 16 (law, licence, HTTPS, data loss) are needed at this depth. (S-3)
- **Q-P9.** D-3: should any workspace caller be able to publish any note and revoke anyone's link, or should sharing need the key (option B)? Each risk is in D-3; the user has not seen it.
- **Q-P10.** D-1: should a server without a usable key start with deletes disabled (chosen), or refuse to start?
- **Q-P11.** D-5: is one live link per note enough? That rules out giving two people links that can be revoked separately.

**TECHNICAL**
- **Q-T1.** Confirm that §15.2's R-36.5 row is wrong about `POST /notes/1/share`, and correct it to "no `Referrer-Policy` and no `X-Robots-Tag`; `Cache-Control: no-store` present". (S-2)
- **Q-T2.** Can R-9, R-68 and R-69's request checks run in process, leaving the spawn only for output with `PORT=0`? If so, D-25 and the port range go. (S-8)
- **Q-T3.** Are `linkStore` and `randomBytes` worth adding to `makeApp`'s signature? Could R-31 and R-38.1 to R-38.3 be dropped or made review-only? (S-9)
- **Q-T4.** Which order do the three tickets land in? Should the docs insertions be anchored by text instead of baseline line numbers? (S-13)
- **Q-T5.** At the boundary, `GET` only, or `GET` and `HEAD`? One wording everywhere. (S-11)
- **Q-T6.** Under A-5 option 2, which Musts change (R-21.1, R-40.1, R-46, R-53)? Should R-21.1 stop asserting "no key"? (S-1, S-12)
- **Q-T7.** Is the mixed 404 on `/share/` (JSON for a bad token, Express HTML for `/share/` and `/share/T/x`) intended, given §5.4 step 2's "one answer for every link that does not work"? (S-7)
- **Q-T8.** Who authorizes the §11 and §15.5 network call to the GitHub Advisory Database? It is not a vetted RULES §5 command.
- **Q-T9.** Should README's Run block show `WORKSPACE_KEY`? (S-15)
