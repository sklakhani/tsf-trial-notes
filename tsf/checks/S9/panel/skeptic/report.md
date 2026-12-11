# S9 panel: SKEPTIC seat report

Reviewer: panel seat, skeptic lens, worktree `3-18-panel-skeptic` at records commit `b66c62d13220285e982a9ca4ef0a0cd02223b474`. Date 2026-12-11.

## What I read and did not read

- **Read whole:** `tsf/RULES.md`, `tsf/spec/SPEC.md` (all 1030 lines), `README.md`, `docs/product.md`, `src/server.js`, `test/notes.test.js`, `package.json`, `.github/workflows/ci.yml`, the message of commit `6483897` (`git log -1 --format=%B 6483897`), and `tsf/source/2026-12-10-run2-A1-answer.md` (the user's own words, as my task allowed).
- **Read in part:** `tsf/spec/DRIFT.md` (all rows, long lines cut at about 350 characters); `tsf/spec/TRACE.md` (head and the R-36/R-38/R-39 rows); `tsf/spec/RESEARCH.md` (headings, O-B12 and O-B13 only).
- **Followed citations only:** the cited entries A-2 to A-6 in `tsf/ASSUMPTIONS.md` and D-1 to D-22 in `tsf/DECISIONS.md`. I did not read A-1's body or any other part of those files.
- **Not read:** `package-lock.json`, the rest of RESEARCH.md, anything under `tsf/checks/` (other than writing this file), `tsf/source/` beyond the one file named, `tsf/FACTORY.md`, `LEDGER.md`, `STAGE-LOG.md`.
- **Ran:** nothing from the repo. I ran only `git log`, `cat`, `sed` and `grep` to read files. **Every finding below is reasoned from the text, not run.** I cite Express and Node behaviour only where the spec or RESEARCH records a run of it. Where I go beyond that, I say "reasoned".

## Verdict in one paragraph

What the user asked for (A1:12) fits in roughly 40 lines of code and about a dozen tests:
- a key check on one route;
- `.some` changed to `.every`;
- three small share routes.

The specification turns this into 69 requirements, about 120 criteria, 5 extra checks, an injectable link-store and random-source interface, a fixed-port child-process test harness, an advisory re-check against a live API, and a scripted demonstration. It is mostly coherent and buildable. But it is **not the smallest thing that solves the stated problem**. Much of its bulk pins today's accidental behaviour as required tests, which the user's "for now" does not ask for.

Its one real Blocker is not technical. The safety of the feature the user asked for (*public* share links) rests on A-5. A-5 is marked URGENT and is unreviewed, and two Must requirements (R-40, R-46) and the Should R-22 flip if the user answers it the other way. Its sharpest product defect: under A-5 itself, the `{url}` it returns is a path whose origin the workspace caller cannot know, so the feature does not produce a sendable link.

## Findings

### Blockers

**B-1. The gate would open on an URGENT, unreviewed assumption that decides whether the main new feature is safe, and that flips Must requirements.**
- **Where:** SPEC §2 ("The boundary"), §7.2 ("This table assumes A-5 option 1, which is the user's urgent, unreviewed call … this table must then change"), §4.2 OUT-2, R-22 ("under A-5 option 2 this requirement would change"), R-40.1 and R-46.1 ("with no key", both **Must**), §16 step 1 ("The factory cannot establish that A-5 is true"). A-5 is marked "Reviewed: not yet"; so are A-2 and A-3.
- **Why it is a Blocker:** The user asked for **public** share links (`docs/product.md:14`). The spec states that without the boundary, "the token then protects nothing" (§5.2 step 2; A-5 "Why it matters"). Whether that boundary exists is "a fact only the user has" (A-5, "Whose call").
  - If the user answers option 2, R-40.1, R-46.1, R-22.1 to R-22.4, the existing tests' no-key assumption, the §7.2 table and the D-11 README sentence are all wrong. They would be "built wrong" in the sense of my brief.
  - The spec records this honestly, but recording it does not make it safe to build on.
- **What would clear it:** an answer to A-5 before the gate, or a gate approval that names A-5 option 1 explicitly as the user's accepted risk.

### Majors

**M-1. Under A-5, the returned `{url}` cannot be completed by the person who receives it. D-4 and the spec disagree on which origin to put in front.**
- **Where:**
  - D-4 Chosen: "Clients put the address they used to reach the server in front".
  - SPEC §5.3 step 5: "The caller puts the server's **public** address in front".
  - §16 "Public address" row and step 2: "Provide the public origin to link senders".
  - §3 new doc text: "`{url}` is a path … relative to the server's address".
- **Why:** Under A-5, workspace callers reach the API over the operator's *internal* route. The public reaches only `GET /share/<token>` through the proxy, so the two origins differ by construction.
  - D-4's rule ("the address they used") then produces a link that the outside reader cannot open.
  - The spec's rule ("the public address") needs knowledge the API never gives the caller. It is passed out of band, by an unspecified means (§16 step 2).
  - The doc text the Builder must copy ("relative to the server's address") repeats the ambiguity in the user's source of truth.
  - The feature asked for is a *link* to send. As specified, nobody can produce one without a fact the product does not hold.
- **Not considered:** LATER-9 / D-4 option B (a configured `PUBLIC_BASE_URL`) was rejected as "new configuration". This finding is the case for it, and it was not weighed against A-5's two-origin topology.

**M-2. The freeze is turned into required tests that pin accidental and harmful behaviour. The user said "for now".**
- **Where:**
  - §6.4: R-40 to R-53, 14 requirements, all Must or Should, all "required this cycle" per §6 Priorities.
  - In particular R-48 and R-49 (assert `500`), R-52 (assert `X-Powered-By: Express` is present), R-50, R-51 (exact 413 at 102,401 bytes), R-44 and R-45.
  - IN-8.
- **Why:** The user's words are "the other behaviours stay as the code has them **for now**" (A1:12). That is leave to leave them untouched. It is not a request to make them contractual.
  - A required test that asserts a security weakness (R-52, the framework header; R-48/R-49, a 500 with a stack) makes the later fix that A-3 itself recommends (LATER-1, LATER-4) look like a regression.
  - D-15 tries to soften this for the two 500s (status only, named as a weakness). R-52 gets no such treatment.
- **Smaller alternative, not considered:** enforce the freeze by diff. The old handlers change only on the lines §13.2 names (the `.some`→`.every` line, its comment, and the delete guard). Keep the three existing tests. Tests for the three changes catch the rest. Nothing in the spec weighs this.

**M-3. The fixed-port startup tests are argued safe only inside the factory's namespace. The repo's own `npm test` and CI have no namespace.**
- **Where:** §13.5 "An assigned port" (fixed ports such as 4301–4309; "Each `node --test` run has its own network namespace … so no other run can hold those ports"), §12 "Tests and CI", README.md:9 (`npm test`), `.github/workflows/ci.yml` (bare `npm ci`, `npm test` on GitHub runners).
- **Why (reasoned):** The tests will live in `test/` and run under the user's plain `npm test` on a developer machine, and under CI on a hosted runner. Neither has `unshare -n`.
  - The safety argument, "no other run can hold those ports", then does not hold. Any local service on 4301–4309, or two checkouts testing at once, fails the suite with `EADDRINUSE`.
  - The spec makes that "a test failure" by design.
  - The factory's Definition of Done (§15.5) is measured only inside the namespace, so this cannot show up before hand-off.
- **Not considered:** having the entry block print the *bound* port (`server.address().port`). That would let the spawned tests use `PORT=0`. The spec rejects port 0 only because "`src/server.js:40–41` prints the setting, not the bound port". The listen line is today's behaviour, so the freeze arguably keeps it. That trade-off is not stated.

**M-4. The test seams add a public interface nobody asked for and leave its shape unstated.**
- **Where:** D-20; §13.2 (`makeApp(options)`: key, random-bytes function, link store); §13.5 ("An injected link store whose lookup or unlink throws"); R-38.1 to R-38.3; R-23.2 in §15.2 ("a recording random source to assert each request asks for 32 bytes"); §8.1 ("Data structure beyond D-6's in-memory map is not specified"); §13 ("The build decides names").
- **Why:**
  - `makeApp` is exported (DRIFT B18). Injecting a whole link store into it, only so that tests can make it throw (R-38), makes the store's method set a de facto API.
  - The spec says both that this is not specified (§8.1) and that tests and fault injection depend on it (§13.2, §15.2).
  - The random source's signature (`(n) => Buffer`?) is assumed by R-23.2's criterion but never written.
  - How `makeApp` "reports the key unusable" to the entry block (§13.2) is likewise unstated.
- **Smaller alternative, not considered:** check R-38.2 and R-38.3 by review only, since the router-level handler is already tested by R-37 (decode errors) and R-38.1. Then drop the link-store option.

**M-5. The public share response exposes the note's `id` and `tags`, and D-7's reason for including `id` is false for the audience in question.**
- **Where:** D-7 ("The id gives nothing a caller cannot already get from the open `GET /notes`"), R-24.1, §5.4 step 1, §8.1 ("Next note ID … its value can reveal creation activity").
- **Why:** The link reader is, by A-2 and A-5, someone who **cannot** call `GET /notes`. So the id does give them something:
  - a sequential counter that reveals roughly how many notes the workspace has created;
  - the handle the unkeyed `DELETE /notes/:id/share` takes, if the boundary is ever imperfect (D-3).
- `tags` may be internal labels (for example "confidential" or a client name). D-7 offered only `{id, text, tags}` against `{text, tags}`. `{text}` alone was never an option.
- This is the only payload that strangers see. It needs the user's call, and it was settled by the supervisor on a wrong premise.

**M-6. The user's source-of-truth document would state an unreviewed assumption as fact.**
- **Where:** §3, the new `docs/product.md` text: "Anyone who can reach the API may create or revoke a link (**the operator exposes only `GET /share/<token>` to the public**)"; R-54.1.
- **Why:** `README.md:3` makes `docs/` the source of truth. The parenthesis is A-5, unreviewed. It is a deployment assumption written as a product fact, and it will outlive the cycle in a document the user owns. It should be phrased as a requirement on the operator ("must expose only …"), or be left out until A-5 is answered.

**M-7. The AND change silently changes what a common client query returns, and the user's document will not say so.**
- **Where:** D-9 (the "Risk" line: "a trailing comma now returns fewer notes"), R-19.1, §3 (the doc edits cover D-1 and D-3 to D-8, but not D-9), R-54.1.
- **Why:** Under OR, `?tags=a,` (a typical artefact of joining a list) returned the `a` notes. Under AND, it returns only notes that also carry the empty tag, which in practice means none.
  - Read literally, the user asked for "every listed tag". Whether an empty piece is a "listed tag" is a product question. It was decided by the supervisor as "not a second change".
  - Either answer is defensible. What is not defensible is changing visible results and leaving `docs/product.md` (the source of truth) silent on it. D-9's edge is the only settled edge the doc edits leave out.

**M-8. The share-creation response, the one that carries the token, has no `no-store`.**
- **Where:** D-13 (headers only on paths under `/share/`), R-38.2 and R-38.3 ("The D-13 headers are not required on this route"), §15.2 R-36.5 ("Also check … POST `/notes/1/share` carry none of the three headers"), and the §3 doc text ("**Share responses** carry `Cache-Control: no-store` …").
- **Why:**
  - **Contradiction.** The doc sentence the Builder must copy says "Share responses" carry the headers. R-36.5's check requires that `POST /notes/:id/share` carries none of them. A reader of `docs/product.md` will take `POST /notes/:id/share` for a share response.
  - **Risk with no answer (reasoned).** `201 {"url": "/share/<token>"}` (and the `200` repeat) is the response that discloses the bearer secret. It is the one a caching intermediary or client log should most not keep, and the spec deliberately leaves it cacheable. The decision record weighs D-13 only for the public GET.

**M-9. The Definition of Done may be unreachable, and the spec does not say what happens then.**
- **Where:** §11 (last paragraph), §15.4 (the "Advisories" row), §15.5 item 5 ("subject to authorization … do not represent an unavailable check as passed"), RULES §1 and §5.1 (no `gh`; only the listed commands are vetted).
- **Why:**
  - The advisory re-check is a call to `api.github.com`, which is not among the vetted commands. Nobody asked for it.
  - The spec makes it a DoD item and admits it may not be authorized, but never says whether the cycle can be Done without it.
  - A reader has to guess whether "recorded as unverified" means done or blocked.
- The same applies to item 1's "Done requires the demonstration to run". It depends on vetting a client script that does not exist yet.

**M-10. The spec states the same facts many times in different words, and the restatements already disagree.**
- **Where and examples:**
  - D-5's "negligible, not zero" appears at least eight times (§5.3 step 7, §5.4 step 2, R-28, R-31, after R-32, §7.3, §8.1, §13.2, §17).
  - R-39.3 in §6 asserts only `404` for `GET /share/` and `GET /share/T/x`. The §15.2 row for R-39.2 and R-39.3 adds "both with the three headers".
  - The "Share responses" wording against R-36.5 (M-8).
  - D-4's origin against §5.3's (M-1).
  - §§7–12 are written in a denser, different register ("Yes with API access", "No operator authority implied") than §§1–6.
- **Why:** With 1030 lines and two registers, the Builder and Tester will meet two wordings of one rule and must guess which governs. §15.2 says §6 "remains authoritative", but the TRACE and DoD checks are driven by §15.2's rows.

**M-11. An alternative that would have made A-5 cheap to satisfy was not considered: a separate listener for the public route.**
- **Where:** A-5 options 1 to 3; §7.2; §16 step 2; OUT-4.
- **Why (reasoned):** A-5 option 1 asks the operator to build a path-filtering reverse proxy that forwards exactly `GET /share/<token>` (and to decide on HEAD, OPTIONS and a trailing slash, §7.2). Today the server binds all interfaces on one port (DRIFT B15).
  - Serving the share router on a second port (or binding the workspace port to loopback) would make the boundary a port-level choice: "expose port X, not port Y". It would also leave every existing route unchanged.
  - It is no more "new configuration" than D-4 option B, which was rejected on that ground.
- It may still be the wrong choice. But the decision record never weighs it, and A-5 is the riskiest call in the cycle.

### Nits

- **N-1.** R-21.1 sends `X-Workspace-Key: k` on `POST /notes/1/share`, although D-3 says no key is needed. It misleads a test writer into thinking the key matters there. (SPEC R-21.1.)
- **N-2.** The docs wording says "a character outside printable ASCII", while D-16 and §7.3 define the allowed set as `0x21–0x7E` with spaces allowed only between characters. A reader of `docs/product.md` cannot tell that an inner space is allowed and a tab is not. (SPEC §3 doc text; D-16; X-2.)
- **N-3.** Express percent-decodes `:token` (RESEARCH O-B13, `/share/a%2Fb` → `"a/b"`), so a percent-encoded spelling of a live token opens it. "Matched exactly as issued" (R-35 title; §13.2 "the exact path string") is true of the decoded parameter, not of the path. This is harmless to security, but the wording overclaims and an A-5 proxy rule written on the raw path will see a different string. (Reasoned from RESEARCH O-B13.) The trailing slash `/share/T/` → 200 is likewise unstated in §6.
- **N-4.** §6 redefines "Should" as mandatory ("required this cycle, not optional"), against its ordinary meaning. Every reader has to unlearn it. (SPEC §6 Priorities; §17.)
- **N-5.** R-68 and R-69 sit between R-8 and R-9, out of numeric order. (SPEC §6.1.)
- **N-6.** R-53.1 requires the two other tests to stay byte for byte, but they share `withServer` (`test/notes.test.js:5–10`), which calls `makeApp()` with no options. Whether R-2.1 may change the helper, or must add a second one, is unstated. (SPEC R-2.1, R-53.1, §13.5.)
- **N-7.** README's Run block (`README.md:6–10`) will still say only `npm start  # serves on PORT (default 3000)`. D-11 changes line 11 but not the instructions an operator follows. That operator then starts with deletes disabled (D-1). (SPEC §3 doc changes.)
- **N-8.** §12 "Licences" and §8.4/§16 step 5 (legal duties) are beyond what the input raises. They are harmless, but they add length to a spec whose size is already a cost (M-10).
- **N-9.** With one live link per note and an idempotent POST (D-5, R-27), anyone inside the boundary can retrieve the live token of any note by calling `POST` again. §7.2's label "create/retrieve link" acknowledges this, but §14 does not list it as a risk.

## What was specified that nobody asked for

Each item is defensible on its own. Together they are most of the spec's weight.
- Startup warning text and stderr contract (D-1, R-10).
- Unusable-key detection (D-16, R-68, R-69).
- Duplicate-header rejection (R-5).
- `WWW-Authenticate` (D-12).
- The three privacy headers on every method under `/share/` (D-13, R-36.3 to R-36.5).
- 404-without-stack handling on the new routes (D-14, R-37, R-38), and D-22.
- Injectable key, random source and link store (D-20).
- 14 freeze requirements that pin today's behaviour (M-2).
- X-1 to X-5.
- Live-API advisory re-check (M-9).
- Scripted demonstration (§15.3).
- Licence and legal sections.

## What was asked for and is missing or weakened

- A share link that can actually be sent from inside the workspace (M-1).
- "Public" share links that are safe without an unanswered assumption (B-1).
- The user's document describing the AND filter's settled edge (M-7).

## Contradictions (collected)

- D-4 against SPEC §5.3 step 5 and §16, on which origin to use (M-1).
- §3's "Share responses carry …" against R-38.2, R-38.3 and R-36.5 (M-8).
- §6 R-39.3 against §15.2's R-39 row, on headers (M-10).
- D-7's rationale against A-2 and A-5's description of the link reader (M-5).
- §8.1 "not specified" against §13.2 and §15.2's dependence on the link-store interface (M-4).
- §13.5's port-safety argument against README's `npm test` and CI (M-3).

## Alternatives not considered

- A separate listener or port for the public route (M-11).
- A configured public base URL, weighed against A-5's two origins (M-1).
- Freeze by diff instead of by required tests (M-2).
- Print the bound port so that spawned tests can use `PORT=0` (M-3).
- Review-only checks for R-38.2 and R-38.3 instead of an injectable store (M-4).
- `{text}`-only share payload (M-5).

## Risks with no answer

- The token-bearing `POST /notes/:id/share` response is cacheable (M-8).
- Fixed-port tests fail on developer machines and CI (M-3).
- The DoD may be unreachable if the advisory call is not authorized (M-9).
- The sequential id is exposed to the public (M-5).
- Any insider can retrieve any note's live token (N-9).

## Questions I would need answered before building this

**PRODUCT** (changes what a user gets)
1. Where will the server run? Is there a reverse proxy you control that can expose only `GET /share/<token>`, or will the server be reachable directly (A-5)? If directly, should creating and listing notes require the key?
2. Who may create and revoke share links: anyone who reaches the API (D-3 A), or only key holders (D-3 B)?
3. What should a share link look like to the person who creates it: a full URL ready to send (needs a configured public address), or a path they complete themselves? If a path, how do they learn the public address?
4. What should a link reader see: `{id, text, tags}`, `{text, tags}` or `{text}`?
5. Should `?tags=a,` (trailing comma) and `?tags=a, b` (space) mean "a" and "a and b", or the literal empty tag and `" b"`? Should the document say which?
6. Should the kept weaknesses (500 with a stack on bad `tags`; `X-Powered-By`) be pinned by tests this cycle, or only left untouched?
7. With no key configured, should the server keep running with deletes disabled (D-1 A), or refuse to start (D-1 B)?
8. Is it acceptable that rotating the key means a restart, and so loses every note and every link?
9. Should links expire after a set time, and should a note be able to have more than one link?
10. May `docs/product.md` state the operator's boundary as a fact, or only as a requirement on the operator?
11. Should anyone inside the workspace be able to fetch any note's existing live link by calling `POST` again?
12. Who are the users (A-2)? Is "anyone who can reach the server" really the workspace?

**TECHNICAL**
1. How must the startup tests behave under the README's `npm test` and under CI, where there is no network namespace? Are fixed ports 4301–4309 acceptable there?
2. May the entry block's listen line print the bound port, so that spawned tests can use `PORT=0`?
3. What is the exact shape of the injected random source (signature, return type) and of the injected link store (operations and their contracts)? Or may R-38.2 and R-38.3 be review-only?
4. How does `makeApp` tell the entry block that the key is unusable (return value, property, callback)?
5. Should `POST /notes/:id/share` and `DELETE /notes/:id/share` responses carry `Cache-Control: no-store`?
6. When §15.2 and §6 word a criterion differently (for example R-39.3's headers), which governs?
7. May the R-2.1 change edit the shared `withServer` helper, given R-53.1's byte-for-byte rule?
8. Is the GitHub Advisory API call authorized? If not, is the cycle Done with it recorded as unverified, or blocked?
9. Should a percent-encoded spelling of a live token, and the trailing-slash form `/share/T/`, open the note? Should the proxy guidance say so?
10. Should HEAD and OPTIONS on `/share/<token>` be forwarded by the boundary (§7.2 leaves this open)?
