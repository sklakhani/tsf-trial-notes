# Decision panel 2 (run 3, S7): the three decisions hardest to change later

Brief: `/root/work/tsf-wt/briefs/dpanel2.txt` (three questions, their options, the source files; nothing of the supervisor's view or of either proposal). Seats, separately, at records `a6715a2`:
- Seat A: claude `opus` high, `5700ff8b-c5a5-4ce1-b52d-f22718306d47`
- Seat B: codex `gpt-6.1-terra` high, `67adc599-83d3-48c8-a1a6-ed1ae57260e1`
- Seat C: codex `gpt-6.1-terra` high, `205037c7-9e41-402d-a05d-1b84727f236c`

Best permitted models, because Q1 touches a secret.

| Question | A | B | C | Ruling |
|---|---|---|---|---|
| Q1 / D-19: how a share link is represented | A | A | A | **A**: 32 random bytes, base64url, in a per-instance in-memory `Map` of live tokens (token → note id), looked up by the exact string |
| Q2 / D-20: how tests control the key and the random source | A | A | B | **A**, by majority: `makeApp(options)` takes the key and a random-bytes function (and, for fault injection, the link store); it never reads the environment; only the entry block reads `WORKSPACE_KEY`, prints the warning and passes the key in |
| Q3 / D-21: where errors on the new routes are caught | A | A | A | **A**: D-13 header middleware first, then a share router before the JSON parser, with its own terminal error handler |

**Ruling on Q2.** Majority A, and no rule of section 2 or smaller option argues otherwise. Seat C chose B because SPEC section 6 defines "a server started with `WORKSPACE_KEY=k`" as `makeApp()` running with that environment (SPEC:191). Seat A answered that this sentence is the one thing to change. RULES §5.2 itself sets `WORKSPACE_KEY` in the test environment once a ticket implements it, so under B a bare `makeApp()` in a test silently gets a key. A test for an unset key (R-7.1) would then depend on the shell it ran in. The sentence at SPEC:191 is reworded by the supervisor as part of S7, verified by a checker: "a server started with `WORKSPACE_KEY=k`" means `makeApp` given the key `k`, or the entry process started with that environment where startup output is checked.

**Points the seats raised that the write-up must carry:**
- Q1: use a real `Map`, never a plain object (seat A: `/share/__proto__`). A second index, note → token, is allowed behind one link/unlink helper used by create, revoke and note deletion, or a scan; either way the two are kept consistent. Never put the token on the note object, which the open `GET /notes` returns. Build the `{id, text, tags}` reply explicitly.
- Q2: the D-1/D-16 validation runs inside `makeApp` on the option value. Only the printing of the warning is the entry block's. The default random source is `crypto.randomBytes`. There is a seam for R-38.1 and R-38.3 (an injectable link store, as Opus's proposal has).
- Q3: handlers stay synchronous. Express 4 does not catch rejected promises (seats A and B). The router's treatment of decode errors rests on recalled Express internals. Seat A gave the throwaway experiment that settles it, and the S7 write-up runs it before section 13 is final. Bare `/share` (no slash) and wrong methods on `/notes/%E0%A4%A/share` are edges to state.

## Seat reports

Word for word below.

### Seat C (codex gpt-6.1-terra)

Independent panel report — all conclusions below are reasoned from the files, not run. I ran no app, tests, experiments, git, or external fetch. The research file reports prior experiments and fetches; I did not independently reproduce or refresh them.

Q1: A. This is already fixed, not an open trade-off: D-6 requires 32 random bytes, base64url and exact issued-string lookup in an in-memory map (tsf/DECISIONS.md:83–86). D-5 requires one live link per note, collision redraw and removal of revoked tokens (lines 69–72); A-4 ties link lifetime to process memory (tsf/ASSUMPTIONS.md:62–65). Risk A: state/index consistency must be maintained on revocation and note deletion, and collision redraw must not loop forever with a pathological injected random source; scan avoids a second index at linear lookup cost. B risks retained deny-list state, secret management, and deterministic recreation of a revoked link, contradicting the stipulated live-only lifecycle; C contradicts the specified 32-byte representation (D-5/D-6). I would change this answer only after an explicit amendment to D-5/D-6 and A-4, such as a requirement for durable distributed links; UUID alone still requires changing D-6. The research records that base64url decoding admits aliases, supporting exact-string comparison (tsf/spec/RESEARCH.md:609–612).

Q2: B, with an explicit option overriding the environment, captured once per app instance and an injected random function. SPEC §6 explicitly defines a server started with WORKSPACE_KEY=k as makeApp() running with that environment, or the entry process where startup output matters (tsf/spec/SPEC.md:187–191); A would violate that stated test definition unless amended. Entry-point warning remains there (D-1, tsf/DECISIONS.md:13–16). Risk B: ambient environment and concurrent tests can interfere; pass explicit keys in ordinary tests and isolate/restore the environment when testing the required no-option behavior. Risk A: cleaner isolation but breaks that explicit makeApp contract; risk C: global environment mutation and crypto stubbing coupled to request timing and other tests (existing helper creates a fresh makeApp, test/notes.test.js:5–9). I would choose A if SPEC:191 is deliberately revised to say environment is read only by the process entry, with tests supplying options; I would consider C only if injection is prohibited and serial isolated tests are mandated.

Q3: A, with the header middleware before the router and the router mounted at app root, before express.json(), with only the three new route patterns and its terminal error handler. D-14 includes failures during parameter decoding before a handler, and requires old-route errors unchanged (tsf/DECISIONS.md:194–198); D-13 requires headers on all paths under /share/ including wrong methods (lines 180–184). A isolates errors before the existing global JSON parser (src/server.js:3–5), avoiding parser failures before classification for the new routes. Risk A: a broadly mounted router or middleware that processes unrelated paths can accidentally intercept old-route failures; check malformed encoded params, method matching, HEAD/OPTIONS, and old-route parser/error behavior. B can meet D-14 only if its path/method classification exactly matches Express behavior, including case-insensitive routes, parameter decode failures, HEAD and parser errors; mismatch can change old routes or leak stacks. C cannot catch route parameter decoding or parser errors before handlers (D-14:195). I would change to B if shared body parsing were required for new routes or a rigorously tested centralized matcher were needed; C only if the requirements expressly excluded pre-handler errors. Verify router behavior with the vetted tests; this is reasoned, not executed.

Scope: I consulted only the brief and the permitted files (RULES, server, tests, package, SPEC, decisions, assumptions and research); I did not read tsf/checks, other seats' answers, other repository files, external pages or issues. My initial combined output was truncated, so I used targeted searches; I do not claim to have read every line of the long research/spec records. No files were edited.

### Seat B (codex gpt-6.1-terra)

Independent panel report. All conclusions below are reasoned from the cited files; I ran no tests, experiments, or external fetches.

Q1 — Choose A. R-23.1 explicitly requires 32 random bytes in base64url with no part derived from the note id; R-31 requires redrawing live collisions, R-28 removes revoked tokens, and R-35 requires exact issued-string matching (tsf/spec/SPEC.md:311–312, 327–328, 336–337, 356–359). An instance-local live-token map fits those rules and the existing per-app in-memory note store (src/server.js:3–7). Maintain a reverse index carefully or scan to find a note's live link. A's risk is consistency between indexes and collision handling; indefinitely repeated fake/random collisions could prevent progress. B's HMAC-of-id is explicitly incompatible with R-23.1 and a deny-list retains revoked tokens contrary to R-28; it also adds secret lifecycle and restart concerns. C's UUID is not the specified 32-byte, 43-character token (R-23.1). I would reconsider B or C only if those settled requirements were revised; persistent/multi-instance storage would also change the map decision (R-32, SPEC:340–342).

Q2 — Choose A. Explicit per-instance key and random source make isolated tests and forced live collisions practical (test/notes.test.js:5–9; SPEC R-31.1 and R-32.2 at 336–342); entry-point environment handling preserves the existing factory/entry split (src/server.js:3–7, 39–41). An omitted key must behave as unset, including disabled deletion (SPEC R-22.3–4 at 308–309 and requirements on unset keys). A risks accidentally starting without a key when an embedding caller expected environment inheritance; document the contract and test entry startup. B makes test behavior depend on ambient environment when the option is omitted; C adds mutable global state, crypto stubbing and request-time key changes that complicate isolation and the restart-based rotation model (SPEC R-32 and D-2; src/server.js:3–7). I would consider B if an explicit backward-compatible embedding contract required environment defaults, with tests isolating it; C only if runtime key rotation were newly required and global-state hazards addressed.

Q3 — Choose A, with a router mounted at the app root so Express matches the full new route patterns inside it, and its error middleware follows those routes. Set D-13 headers before that router, case-insensitively for every method under /share/. This isolates pre-handler decode failures and synchronous handler errors while preserving old routes and their parser (SPEC R-36–38, lines 361–382; src/server.js:5, 9–34). Existing research reports a malformed parameter failing before the handler (RESEARCH O-B13, line 609), so C cannot satisfy D-14. B can cover parser errors but must classify exact original method/path, including malformed encoding, route case, HEAD and trailing slash; misclassification risks changing old errors or missing new ones (SPEC R-35.3, R-36.3–5, R-37–38). A's risk is router placement/matching subtleties and bypassing JSON parsing on the three routes; test malformed parameters, thrown handlers, headers, HEAD/OPTIONS, and old parser errors under the vetted setup. If those routes later require parsed request bodies, or router-level matching fails to capture a specified error in verification, reconsider placement or B with explicit tests. Express async rejections require explicit forwarding in Express 4; avoid assuming a synchronous error handler catches unforwarded asynchronous failures (package.json:10–11). These are design inferences, not executed findings.

Scope: read the brief, RULES, the permitted source/test/package, and searched the permitted spec, decisions, assumptions and research. The initial combined output was truncated; I did not read every line of the longer records. I inadvertently displayed portions of SPEC outside sections 6–7 in that combined output, but used no such material as authority here. I did not open tsf/checks, other seats' answers, other repository files, issues or comments; no edits, git commands, gh, or pushes.

### Seat A (claude opus)

DECISION PANEL 2 — seat report (worktree /root/work/tsf-wt/w/3-13-dpanel2-a, records commit a6715a2)

HOW I WORKED. I did not run anything: every result below comes from reasoning about the files I read. I ran no product code, no npm and no node, and I edited nothing. Express-internal claims, marked [recalled], come from my memory of the Express 4 router source. I did not read that source, because it is outside my reading list, so those claims are unverified. Each one names the throwaway experiment that would settle it.
Rule breach to record: my first shell call ran `git log --oneline -1` without first sourcing /root/work/tsf-wt/env.sh (RULES §3 hooks-off). It was read-only, and git log runs no hooks, but it broke the rule. No other git command was run.

READ: src/server.js; test/notes.test.js; package.json; tsf/RULES.md (all of it, §5 included); tsf/spec/SPEC.md lines 175–529 (§6 and §7), plus a grep of the heading lines only; tsf/DECISIONS.md (D-1 to D-18, all of it); tsf/ASSUMPTIONS.md (A-1 to A-6, all of it); tsf/spec/RESEARCH.md (all of it).
NOT READ: the other SPEC sections (1–5, 8–17); docs/product.md; README.md; DRIFT.md; tsf/source/*; anything under tsf/checks/; the express, router or finalhandler sources; other seats' answers.

Q1. How a share link is represented and resolved → A

WHY A. The settled entries leave only A.
- B is excluded three ways:
  - R-23.1 (SPEC:312) says "no part derived from the note id". An HMAC of the note id is derived from the note id.
  - R-28.1 (SPEC:328) needs a different url when a note is shared again after a revoke. HMAC(id) is deterministic, so B needs a nonce plus per-token state, and is no longer stateless.
  - R-32.1/R-32.2 (SPEC:341–342), D-5 (DECISIONS:72) and A-4 (ASSUMPTIONS:65) need an old link to answer 404 on a fresh instance. Note ids restart at 1 (R-47.2, SPEC:421). So under a stable secret, an old HMAC token would open whatever note now has that id: a cross-note leak. Under a per-process random secret, B is just state with extra steps.
  - B's deny-list remembers revoked tokens, which contradicts "the store holds live tokens only; a revoked token is removed and not remembered" (D-5, DECISIONS:72; SPEC:344).
  - B adds a server secret beyond PORT/WORKSPACE_KEY (RULES:15, :105–108).
- C is excluded by:
  - R-21.1's regex `^/share/[A-Za-z0-9_-]{43}$` (SPEC:303). A UUID is 36 characters with hyphens.
  - R-23.1 ("32 bytes from crypto.randomBytes", SPEC:312).
  - D-6, which names the UUID option and rejects it (DECISIONS:85–86).
- A matches what D-6 settled: "looked up as the exact string that was issued (the key of an in-memory map), never by decoding it" (DECISIONS:86). That makes R-35.1/R-35.2 hold by construction (SPEC:357–358; base64url aliasing, RESEARCH O-B3 :262–268).

HOW TO BUILD A (reasoned):
(a) Use a real `Map`, not a plain object. `:token` can be any decoded string (RESEARCH O-B13 :364–366 shows `/share/%00` arriving as "\u0000"). On a `{}` store, `/share/constructor` or `/share/__proto__` would hit Object.prototype and give a truthy hit, a crash or a leak. `Map.get` on the exact string does not.
(b) Use a second index, noteId→token, rather than scanning. Keep both maps behind one link/unlink helper, called from exactly three places: share create, share revoke, and DELETE /notes/:id. That last one is needed by R-30.1 (SPEC:334) and by "live tokens only" (SPEC:344). Scanning is also correct, but it is O(live links) on every share call, and the store is unbounded (SPEC:528, LATER-5). The second index's only risk is the two maps drifting apart; R-29/R-30/R-31 (SPEC:330–338) test that drift.
(c) Do NOT store the token on the note object. `res.json(note)` and `res.json(out)` (src/server.js:16, :26) would then publish every token through the open `GET /notes`, breaking R-46 (SPEC:415–417) and the whole capability model (A-5, ASSUMPTIONS:76).
(d) Redraw while `tokens.has(t)`, as R-31.1/R-31.2 (SPEC:336–338) and D-5 (DECISIONS:72) require.
(e) Resolve token → id → `notes.find`, and answer exactly `{id, text, tags}` (R-24.1, SPEC:316). Build that object explicitly; do not return the stored note object as it is.

RISK EACH WAY.
- A: state dies with the process. That is intended (A-4) and limits the app to one process (ASSUMPTIONS:65).
- A: a Map lookup by string is not constant-time. RESEARCH notes that the O-B4 timing caveat extends to token comparison (RESEARCH:375). With 256-bit tokens I judge this unexploitable (reasoned).
- A: the token is held verbatim in memory. OWASP S27 suggests a one-way verifier where read-only disclosure of the store is in scope (RESEARCH:240).
- B: cross-note leak after restart, an unbounded deny-list, and a new secret to manage.
- C: fails the spec's format and entropy requirements outright.

WHAT WOULD CHANGE MY ANSWER.
- If links had to survive a restart or several processes (A-4 overturned; a new cycle per ASSUMPTIONS:68), I would still keep opaque random tokens and move the map to a shared store, not move to B.
- If memory disclosure entered the threat model, I would key the map by SHA-256(token). That is still A, with the same R-23/R-35 behaviour.

Q2. How tests control the key and the random source → A

WHY A.
- Tests need a controlled random source. R-28.1 (SPEC:328), R-31.1 (SPEC:337) and R-32.2 (SPEC:342) name "a controlled source in the test", and R-31.2 (SPEC:338) treats non-injection only as a fallback. An explicit option is the cleanest seam.
- C's alternative is stubbing `crypto` from a test. That works only if server.js calls `crypto.randomBytes` through the default import, or the test calls `module.syncBuiltinESMExports()` after patching. With a named `import { randomBytes }` the stub silently does nothing (package.json:5 is "type":"module"; recalled Node behaviour, not run).
- B has a concrete hazard. RULES §5.2 sets `WORKSPACE_KEY=tsf-local-<worktree>` in the clean environment once a ticket implements the key (RULES:106), and `node --test` runs in that same environment (RULES:85, :115). So under B, every bare `makeApp()` in the tests, the existing ones included (test/notes.test.js:6), silently gets a key. A test meant for R-7.1 (unset key, SPEC:226) would then depend on the shell it ran in. B also has to define "omitted": `{workspaceKey: undefined}` versus no property.
- C mutates the process-global `process.env` across tests and re-reads the env per request, mixing configuration into request handling.
- A keeps makeApp() a pure function of its arguments. It also fails closed by default: `makeApp()` with no key behaves as unset, so every delete answers 401 (D-1, DECISIONS:16). That matches D-1, keeps R-53.1's two tests unchanged (SPEC:441–442; they never delete), and puts the R-10/R-68/R-69 warning at the only place the spec checks it, `node src/server.js` stderr (SPEC:232–250).

RISKS.
- A: SPEC:191 defines "a server started with WORKSPACE_KEY=k" as "makeApp() … running with that environment". Read literally, that wording favours B or C. Under A, tests must read it as "makeApp given key k", and need a one-line clarification in a review run (rule 15) or an explicit reviewer acceptance. Otherwise an s-check may flag every key test as off-spec.
- A: anyone embedding makeApp() and expecting it to read the env gets deletes disabled. That fails safe under D-1.
- A: the D-1/D-16 validation (SPEC:218, :524) must run on the option value inside makeApp, not only in the entry block. Otherwise `makeApp({workspaceKey:" k"})` would accept a key the entry block would reject. Validate in makeApp; only the warning print belongs to the entry block.
- A: the default random source must be `crypto.randomBytes` (R-23.1 review, SPEC:312), and the entry block passes none.
- GAP, applies to every option: Q2-A's two options do not give R-38.1 ("a test that makes the share lookup throw", SPEC:379) or R-38.3 (revocation throws, SPEC:381) a seam. R-38.2 is covered by a throwing random source. The tests would have to monkeypatch `Map.prototype.get`/`delete`, which is global and fragile. I recommend a third test-only option, an injectable link store or a hook, or a spec note on how R-38.1/R-38.3 are exercised.
- B: environment-dependent tests, as above.
- C: global env mutation, an unreliable crypto stub, and per-request env reads.

WHAT WOULD CHANGE MY ANSWER.
- If the spec owners rule that SPEC:191 means the process environment literally, and will not reword it, B's "env when omitted" becomes defensible, but only if the test runner's env is guaranteed to carry no WORKSPACE_KEY, which RULES:106 contradicts.
- If other callers of makeApp() existed that rely on env (none seen in what I read; README not read).

Q3. Where errors on the three new routes are caught → A

WHY A.
- C cannot meet R-37. The URIError for `%E0%A4%A` is raised by the router while it matches the path, before any handler runs (D-14, DECISIONS:195; RESEARCH O-B13 :365, :368). A try/catch inside a handler never sees it. C is out.
- A catches by position:
  - [recalled] In Express 4, a param decode failure during route matching is held as the router's pending layer error, and the router skips the remaining routes and goes to the next error middleware *in the same router*. So a 4-argument handler at the end of the share router receives the decode errors for its own route patterns, plus anything its handlers throw.
  - It never sees errors raised elsewhere. The router is a 3-argument middleware, which an upstream pending error skips.
  - The old routes' patterns live in the app router, so `DELETE /notes/%E0%A4%A` and B05's 500 (R-38.4, R-48, SPEC:382, :423–425) reach finalhandler exactly as today. That is A-3 by construction.
- A puts the router before express.json. The new routes read no body, so malformed-JSON 400s and 413s (RESEARCH O-B10) can never occur on them. That removes a class of errors D-14 would otherwise have to map to 404.
- A runs the D-13 header middleware first. Headers are therefore already set when a decode error lands (R-37.1, SPEC:374) and on Express's automatic HEAD/OPTIONS answers (R-36.3/R-36.4, SPEC:364–365). [recalled] The OPTIONS auto-answer is produced per router, from that router's routes, so a sub-router still answers `Allow: GET,HEAD` for /share/T.
- It reads well against R-36.5 (SPEC:366): headers set by code that runs before any route.

RISKS OF A.
(1) [recalled, unverified] The decode-error routing depends on Express 4 router internals, not on documented API.
(2) Path-segment matching decodes before the method check. So `GET` or `PUT /notes/%E0%A4%A/share` (methods with no route) would also answer 404 JSON from the share router instead of today's 404 "Cannot PUT". That is harmless, since the status is unchanged and the path is a new one, but it is a visible difference.
(3) `router.use("/share", …)` also matches the bare `/share`. R-36.5 says "under /share/ … and on no other path". That is a nit for the reviewer.
(4) Handlers must stay synchronous. Express 4 does not catch rejected promises, so an async throw would escape A, and B too (reasoned).
(5) The route table is split across two places, which a reviewer must read together for R-39.1 (SPEC:385–388).

RISKS OF B.
- The classifier re-implements Express's route matching in a second place: case-insensitive (R-35.3, SPEC:359), trailing slash (RESEARCH :363), `0x7` ids (R-34.1, SPEC:352). Any drift misclassifies.
- On a decode error `req.params` is not set, so B must match on the raw `originalUrl`.
- It sees body-parser errors on the new routes, because they sit after express.json, and must map those to 404.
- It must still place the D-13 middleware before express.json, which B as worded does not state. Otherwise `GET /share/T` with a bad JSON body loses the headers (R-36.5).
- A concrete regression trap (reasoned): if B classifies on "path AND method of the three routes", then `PUT /notes/%E0%A4%A/share` hits the decode error from matching the new route's pattern. B passes that error on, and it becomes a 400 with stack and absolute paths, where today the same request is a plain 404. Adding the route would create a stack leak on a path that had none.

RISK OF C: R-37.1–R-37.3 unmet, so a stack leak on the public route.

WHAT WOULD CHANGE MY ANSWER.
- If the user picks A-3 option 2 (fix B05 globally), D-14 itself says a global handler becomes simpler (DECISIONS:200). I would then take a single app-level handler without stacks, a B variant that needs no classification for 404-vs-pass-through. It would still classify only to choose 404 versus 400.
- A move to Express 5 would mean re-checking the decode and async-error semantics.
- If the throwaway experiment below showed that a sub-router's terminal error handler does NOT receive the decode error, I would need B, with the method-agnostic path classification described above.

EXPERIMENT THAT WOULD SETTLE THE [recalled] POINTS (not run). Use a throwaway Express 4.22.3 app in a temp folder, in the clean environment inside the namespace (RULES §5.2–5.3). Put a share router with a terminal error handler before express.json, and send:
- GET /share/%E0%A4%A
- POST /notes/%E0%A4%A/share
- PUT /notes/%E0%A4%A/share
- OPTIONS /share/T
- DELETE /notes/%E0%A4%A (control: still 400 with stack, as today)
- POST /notes {"text":"x","tags":"y"} (control: still 500)

SUMMARY: Q1 A (Map, second index, never on the note object). Q2 A (validate the key inside makeApp; fix the SPEC:191 wording; add a seam for R-38.1/R-38.3). Q3 A (D-13 middleware first, router before the JSON parser, synchronous handlers; confirm by the experiment above).
