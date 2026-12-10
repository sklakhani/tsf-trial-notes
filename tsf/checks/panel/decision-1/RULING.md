# Decision panel 1 (run 3, S2): D-1, D-3, D-4, D-5

Brief: `/root/work/tsf-wt/briefs/dpanel1.txt` (copied below in substance: the four questions, their options, the six source files, nothing of the supervisor's view). Seats, each separately, at records commit `33b7debdc524e7710d1c92a7b8287a6f4c01de5e`:

- Seat A: claude `opus` high, `30d88d34-76b6-4f39-9207-4e42733d4be2`
- Seat B: codex `gpt-6.1-terra` high, `d4065d88-bb79-4277-9d68-3dce0337a135`
- Seat C: codex `gpt-6.1-terra` high, `6bd56d5a-a6d0-458f-a6c5-f1bdd28b9c22`

The question touches keys and permissions, so the best permitted models were used (owner's rule: none above Opus; GPT on `gpt-6.1-terra`).

| Question | Seat A | Seat B | Seat C | Ruling |
|---|---|---|---|---|
| Q1 / D-1: delete when `WORKSPACE_KEY` unset or empty | A | A | A | **A: fail closed**, server starts, one warning line; an empty value counts as unset |
| Q2 / D-3: who may create and revoke share links | B (key for both) | A (open) | A (open) | **A: open**, by majority (below) |
| Q3 / D-4: what `{url}` contains | A | A | A | **A: a path, `/share/<token>`** |
| Q4 / D-5: second POST while a link is live | A | A | A | **A: one live link per note; the same url again** |

**Ruling on Q2.** The rule is to go with the majority unless a rule of section 2 or the smaller, more reversible option says otherwise. Here those two point in different directions. Option A is the smaller option: it adds no check. Option B is the more reversible: seat A argued, with reason, that loosening a check later breaks no client. No rule of section 2 decides it either way. So the majority stands: **A**. The supervisor had leaned towards B before the panel (D-3, "Recommended" as first written), and that lean is not evidence. What decides it is the majority's reason: under the boundary assumed in A-5, only the workspace's own people reach the routes that create and revoke links. Those people can already read every note through `GET /notes`, which stays open by the user's freeze. So an open share route gives them no power they lack. Seat A named what would change its own answer: "evidence that the whole API is publicly exposed ... (→ A)". That is the opposite case from A-5's assumption, and in that case it still lands on A. The dependency is recorded both ways. If the user chooses A-5 option 2 (the key on creating and listing), then creating and revoking links take the key too: D-3 follows A-5.

Edges the seats raised that the specification must state (all already in entries): an empty key equals unset, and a blank header never matches (seat A; D-1, D-2). The key must be readable where `makeApp()` builds the app, because tests build it directly (seat A, `test/notes.test.js:6`; S7). The status code of a repeat POST (seat A; D-8: 200). The path must be stated as relative to the server's origin (seat A; D-4). Deleting a note kills its link (seat A; D-8).

## Seat reports, word for word

### Seat A (claude opus), word for word

DECISION PANEL REPORT (dpanel1). Worktree /root/work/tsf-wt/w/3-05-dpanel-a.

WHAT I DID
- RAN: `. /root/work/tsf-wt/env.sh`, then `git rev-parse HEAD` = 33b7debdc524e7710d1c92a7b8287a6f4c01de5e (matches brief); `git status --short` = clean; `cat -n` of tsf/RULES.md and the six named files. Nothing else ran: no install, no test, no server, no probe, no gh, no push. Nothing edited; worktree still clean.
- Every conclusion below is REASONED from the files cited, not observed at runtime.
- NOT READ: everything else in the repo, including package.json, package-lock.json, .github/workflows/ci.yml, tsf/ASSUMPTIONS.md, tsf/DECISIONS.md, tsf/FACTORY.md, other tsf/spec/* files, every tsf/checks/* file (DRIFT.md cites S1 audits/probes there; I took those citations as written, unverified), the commit message of 6483897 (I know it only as DRIFT C01–C05 quote it), and no other seat's answer. No external facts fetched or relied on.

Ground facts used throughout (READ):
- docs/product.md:8 — delete needs `X-Workspace-Key` matching `WORKSPACE_KEY`; "a missing or wrong key returns 401 and deletes nothing".
- docs/product.md:15–17 — F3: POST returns `{url}` with unguessable token; GET /share/:token read-only, "no other routes exposed"; `DELETE /notes/:id/share` "invalidates the token" (singular). Silent on who may create/revoke, URL form, multiplicity, lifetime.
- User's words (tsf/source/2026-12-10-run2-A1-answer.md:12): delete "returns 401 without it or with a wrong one"; AND tag match; build F3; "Nothing else changes: the other behaviours stay as the code has them for now, and the specification will decide the details I have not."
- Today: server starts with no key and reads only PORT (src/server.js:39–41); create/list/delete are open (src/server.js:9–34; DRIFT B14, tsf/spec/DRIFT.md:89); notes in memory only (src/server.js:6–7; README.md:11); README promises `npm start` serves on PORT (README.md:8) and "no secrets" (README.md:11, conflict M08 at DRIFT.md:51).

=== Q1 (D-1): delete when WORKSPACE_KEY unset or "" ===
PICK: A — fail closed, every delete 401, server still starts, one warning line.
Why:
- docs/product.md:8 and the user (A1-answer:12) both say a missing key returns 401. With C, a keyless delete succeeds whenever the operator forgot the key — the exact drift being closed (DRIFT D06, :58), and on a keys/personal-data path (DRIFT.md:12). C is out.
- B changes behaviour the user said stays: the server today starts with no configuration (src/server.js:39–41) and README.md:8 says `npm start` serves; README.md:11 says "no secrets". Under B, a fresh checkout following the README no longer starts, and create/list (which need no key, src/server.js:9–27) become unavailable just because deletes are unconfigured. That is a broader change than "nothing else changes".
- A is the literal reading of docs:8: no header can "match" an unset key, so 401. Treat "" exactly as unset; otherwise a request with an empty `X-Workspace-Key:` header would string-match an empty key and fail open by accident (DRIFT D06 lists empty-string key and blank header as unspecified, :58).
- The warning line is the one addition; it sits beside the existing single startup log (src/server.js:41, DRIFT B16 :91).
Risk of A: an operator who forgot the key sees 401s and may read them as "wrong key"; mitigated by the startup warning only if someone reads the log. A key present in the environment but read only at startup vs per request is a spec detail (tests build the app via makeApp(), test/notes.test.js:6, so the key source must be injectable or read from env at makeApp time). test/notes.test.js:41–50 must change either way (asserts keyless 204).
Risk of B: breaks README run instructions and dev/test runs that don't set a key; loudest misconfiguration signal, but takes down create/list too.
Risk of C: silent open deletes in any deployment missing the key; contradicts docs:8 and the user's words.
Would change my answer: the user saying a missing key is a deployment error that must stop the service (→ B), or that local/dev use should not need a key (→ C, but only with explicit user say-so since it contradicts docs:8); README.md being revised to require the key (weakens the B objection).

=== Q2 (D-3): who may create / revoke a share link ===
PICK: B — both need the workspace key.
Why:
- Nothing decides this: docs:15–17 is silent and the user left details to the spec (A1-answer:12). "Nothing else changes" covers existing behaviours; share routes have no code (DRIFT D09–D12, :62–65), so the "create/list are open" precedent does not bind them.
- Creating a link is the one F3 act that can move note content beyond the server's current audience: docs:16 ("no other routes exposed") implies /share/* is the public surface while the rest is not. Publication is irreversible once someone has viewed it; the only access rule the documents state is the key (docs:8). DRIFT.md:12 flags share links as publishing note content.
- Revocation is the protective act; gating it with the same key keeps one permission model ("key holder administers"), and stops anyone who can reach the server from silently killing links others rely on.
- Strict-first is cheap to relax later (opening a route breaks no client); tightening later breaks every client that shares without a key.
- C is inverted: it protects the reversible act (revoke) and leaves the irreversible one (publish) open.
Risk of B: invents a requirement the user did not state; clients that create notes without the key cannot share; with Q1-A, a server with no key can create no links at all. Incremental security is limited because anyone who can reach the API can already read every note via GET /notes (src/server.js:19–27, B14) and copy it out — the key stops the server itself from becoming the publisher, not leakage.
Risk of A: anyone who can reach the API can publish any note at an unguessable public URL and anyone can revoke anyone's link (vandalism); matches today's open model (B14) most closely.
Risk of C: open publication (as A) plus key friction on the cleanup step.
Would change my answer: the user saying share links are a self-serve feature for every workspace member without the key (→ A); evidence that the whole API is publicly exposed, so GET /notes is already world-readable and gating create adds nothing (→ A); the user saying only vandalism of links worries them (→ C).

=== Q3 (D-4): what {url} contains ===
PICK: A — a path only, `/share/<token>`.
Why:
- The server knows no public origin: it reads only PORT (src/server.js:40) and listens on all interfaces with no host (src/server.js:41, DRIFT B15 :90). A path is the only value it can return that is never wrong. A relative reference is still a URL reference, so docs:15 `{url}` is satisfied if the spec states it is relative to the server's origin.
- C trusts a client-controlled header: behind a proxy (implied by docs:16's "no other routes exposed") Host is the internal name, so links come out wrong; a forged Host yields a link to an attacker's domain (low harm here since it returns to the same caller, but a needless trust in input).
- B adds a new environment setting nobody asked for, outside "nothing else changes" (A1-answer:12); RULES §5.2 lists only PORT and WORKSPACE_KEY; it needs its own validation rules (scheme, trailing slash) and would be undocumented behaviour unless docs/ is updated.
Risk of A: a human pasting the raw value gets an unusable "/share/abc"; every client must join it to an origin (spec should say clients resolve with standard relative-URL resolution, e.g. new URL(url, origin), which also tolerates a later switch to absolute). Also docs:15 might be read as promising an absolute link — the spec must state the form.
Risk of B: new config surface and validation; a misconfigured base silently produces dead links; otherwise the most convenient.
Risk of C: wrong links behind proxies; Host-header injection class of bug.
Would change my answer: the user wanting links usable as-is by people (copy-paste out of a client), or a deployment where the public origin differs from the API origin and clients cannot know it — then B (my close second, since it degrades to A when unset). Nothing I can foresee moves me to C.

=== Q4 (D-5): POST share when a live link exists ===
PICK: A — one live link per note; a second POST returns the same url.
Why:
- docs:17 says revocation "invalidates the token" — singular — and names the note, not a token. One live token per note is the model the document describes; B contradicts the singular and, since revocation kills all tokens together, multiple tokens give no per-recipient control while multiplying live secrets.
- A is idempotent: a client retry or double submit does not break a link already handed out. C silently kills a link already sent to someone whenever anyone POSTs again.
- Rotation stays available under A: DELETE /notes/:id/share then POST gives a new token (old never revived).
Risk of A: a caller allowed to POST can retrieve the existing token (with my Q2-B, only key holders; under Q2-A, anyone — though they can already read the note via GET /notes, src/server.js:19–27); rotating after a leak takes two calls; status for the repeat (200 vs 201) must be fixed by the spec.
Risk of B: many live tokens per note, revoke-all only; harder to reason about what is exposed; contradicts docs:17's singular.
Risk of C: accidental rotation breaks shared links; non-idempotent create.
Would change my answer: the user wanting "share again" to mean "rotate" (→ C), or per-recipient links (→ B, but only with a per-token revocation route, which docs:17 does not describe).
Related edges the spec must still state (not asked, noted only): what happens to the link when the note is deleted (DRIFT D12 :65 lists deletion effects as unspecified); all links die on restart because storage is memory-only (src/server.js:6–7, README.md:11); token lifetime otherwise unbounded.

SUMMARY: Q1 A, Q2 B, Q3 A, Q4 A. All reasoned, none ran beyond reading files and git rev-parse/status.

### Seat B (codex gpt-6.1-terra)

Independent panel report. All choices and risk assessments below are reasoned from reading, not executed or observed by me. The user delegates unspecified details to the specification while retaining other current behavior (tsf/source/2026-12-10-run2-A1-answer.md:10–12).

Q1 D-1 — A. The documented requirement rejects a missing or wrong key, and absence/empty configuration cannot safely provide a meaningful matching credential (docs/product.md:8; tsf/spec/DRIFT.md:58). Keeping startup available preserves the existing listener and open create/list routes as far as possible (src/server.js:9–20,39–41). Risk A: deletes unavailable until configuration is corrected, and a warning could be missed. Risk B: deployment outage blocks even open reads and creates; risk C: unprotected destructive deletion defeats the requested guard. I would change to B if deployment policy requires rejecting all misconfiguration at startup; C only if the user explicitly accepts unguarded deletes.

Q2 D-3 — A. F3 does not specify authorization, and open creation/revocation fits the existing reachability-based model and the user's instruction to preserve other behavior (docs/product.md:14–17; src/server.js:9–20; tsf/source/2026-12-10-run2-A1-answer.md:12). Risk A: any reachable caller can expose or revoke a link; open listing already exposes notes to reachable callers, although link holders could have different reachability (src/server.js:19–26; docs/product.md:15–16). Risk B: key distribution and configuration block both actions; C still allows unauthorized publication while restricting recovery. I would choose B if share administration is intended as privileged, or C if there is a specific requirement to protect link availability while allowing open publishing.

Q3 D-4 — A. The product requires a URL containing an unguessable token, but does not specify origin or configuration (docs/product.md:15; tsf/spec/DRIFT.md:63); a relative path lets the caller resolve the origin and avoids trusting a request header or adding settings. Risk A: a consumer needs a known base to share a fully qualified link. Risk B: extra configuration may be missing or wrong, producing unusable links; risk C: a caller-controlled Host could produce misleading links. I would choose B if consumers require ready-to-send absolute links and can supply a trusted public base; C only with an established trusted-host policy.

Q4 D-5 — A. One stable token per note makes the documented singular revocation straightforward and avoids surprising invalidation by repeated creation (docs/product.md:15–17; tsf/spec/DRIFT.md:65). Risk A: a caller cannot rotate a compromised link without revoking then creating; B accumulates active links and expands exposure until revocation; C unexpectedly breaks a previously shared link on a repeated request. I would choose C if explicit rotation on every creation is desired, or B if independent simultaneous links are a requirement.

I read only RULES.md and the six files named in the brief, plus the brief itself. I did not read other agents' answers, repo history, other files or external sources. I ran no application, tests, git or network commands and made no edits; the audit's recorded runs are others' observations, not mine.

### Seat C (codex gpt-6.1-terra)

Independent report — all recommendations and risks are reasoned from the files, not run. The user explicitly leaves these details to the specification (tsf/source/2026-12-10-run2-A1-answer.md:12); they are decisions, not claims of existing behavior.

Q1 D-1: A. Denying every delete with an unset or empty key preserves the documented requirement that a missing or wrong key returns 401 (docs/product.md:8), while retaining startup and open note creation/listing (src/server.js:9–20,39–41). A's risk is an operator may overlook the warning and deletes remain unavailable; B makes the whole service unavailable, disrupting creation and listing; C permits deletion without the requested protection. B would be preferable if deployment policy requires all features to be ready before accepting traffic; C only if the user explicitly accepts unprotected deletion. The warning is a proposed operational signal, not an existing behavior.

Q2 D-3: A. Creation and listing are already open (src/server.js:9–20; tsf/spec/DRIFT.md:89), and the requested key applies specifically to deleting a note; the new share permissions are unspecified (docs/product.md:8,14–17; tsf/spec/DRIFT.md:63–65). A is consistent with that existing access model, but any reachable caller can create or revoke links, including exposing note content via a token. B restricts both operations but introduces a new key requirement; C still permits unwanted sharing while restricting revocation. I would choose B if the user intends the key to guard sharing operations too, or if the server is reachable by untrusted callers and those callers should not control sharing. Existing open listing means the token is not a general confidentiality boundary (src/server.js:19–26).

Q3 D-4: A. A path provides the specified token-bearing URL without inventing a public origin or configuration (docs/product.md:15–16; src/server.js:39–41). Its risk is clients need an appropriate base to produce a copyable absolute link. B supports a configured public origin but adds configuration and an absent-setting fallback clients must handle. C is convenient but depends on request Host being a trustworthy, externally correct origin; a caller-controlled or proxy-altered host could yield a misleading link. I would choose B if clients need standalone absolute links and the operator can configure a canonical public origin; C only with a verified trusted-host/proxy policy and an established external scheme.

Q4 D-5: A. One live link per note makes the singular token and note-addressed revocation straightforward (docs/product.md:15–17) and avoids surprising breakage on retries. A risks retaining a previously distributed link when a caller wanted rotation, and requires retaining its token to return the same URL. B allows independently distributed links but increases the number of live credentials and revocation must invalidate all; C rotates easily but a repeat request silently breaks existing shares. I would choose B for a requirement for independently issued links, or C for an explicit rotation-on-create requirement. As notes are in memory and reset on restart (README.md:11; src/server.js:6–7), persistence across restart is not assumed.

Read only the brief, tsf/RULES.md and the six requested files. Did not read other agents' answers, other repository files, history, external sources, or runtime configuration. No tests, server, git or probes were run; no files were edited. Audit statements about prior probes are attributed in tsf/spec/DRIFT.md:33–35 and were not independently rerun.
