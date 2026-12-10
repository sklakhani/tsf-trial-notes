# S2 consultant report (goldfish), word for word

Agent: da0fe71f-7845-48ba-9cfd-8b78b49f08a9, codex gpt-6.1-terra high, worktree at df5e26ac3340182087be1a972b85f56ae200124b. Received 2026-12-11 (UTC).

Independent review — all findings below are REASONED from the specified files; I ran no application, tests, probes, Git or external research. These are risks and decisions for the remaining specification, not claims that proposed behavior has been implemented.

BLOCKER — Public-link boundary is illusory unless deployment reachability is explicit (docs/product.md:14–17; src/server.js:19–27,39–41; SPEC.md:13–15). Anyone who can reach the same server can already list every note without a token. What does “no other routes exposed” mean when a recipient can call /notes directly? A link can satisfy its own read-only route and still expose the whole workspace. The user's instruction to preserve other behavior constrains an application-level fix; require an explicit deployment/access-boundary decision rather than implying the token protects workspace notes.

BLOCKER — Share lifecycle and authority are unspecified (docs/product.md:15–17; SPEC.md:13). Who may create or revoke a link, and how is that authority checked? Can anyone who can reach the API publish a note or revoke its link? Define repeated creation, whether multiple tokens coexist, revoke-all versus one token, behavior after note deletion, and response for unknown or revoked tokens. Without these, revocation can leave a still-valid link or allow an outsider to create a new one immediately after revocation.

MAJOR — In-memory state makes links and notes disappear on restart, and sequential IDs restart (README.md:11; src/server.js:6–7,14; docs/product.md:15–17). Specify that links die with the process, and ensure an old token cannot resolve to a different note after restart or deletion and ID reuse. Multi-process deployments would also have independent notes and token stores; shared links may fail across instances. The requested unchanged storage behavior makes durability a product limitation, not an implicit promise to add a database.

MAJOR — Key configuration and failure ordering are undefined (docs/product.md:8; SPEC.md:11; src/server.js:29–33). An unset or empty WORKSPACE_KEY must not accidentally authorize an absent or empty header; decide fail-closed behavior and whether authentication precedes lookup for missing IDs. Specify duplicate headers and key rotation. Otherwise a deployment can silently lack protection or disclose note existence through different responses. Whether constant-time comparison is warranted depends on the intended exposure.

MAJOR — Token confidentiality and URL construction are underspecified (docs/product.md:15–16). Define cryptographically random token strength, collisions, malformed tokens, origin construction, and handling in server/proxy logs and browser referrers. A forged Host-derived URL or leaked bearer token can disclose the note. Actual infrastructure and logging are unverified; don't assume existing controls.

MAJOR — One passing test per change is insufficient as an acceptance criterion (SPEC.md:15; test/notes.test.js:26–50). Existing filter coverage cannot distinguish AND from OR, and the delete test expects keyless success. Require negative key checks that verify the note remains, authorized deletion, a multi-tag counterexample, share read/revoke/delete lifecycle, and tests for non-disclosure across notes. Decide empty, repeated, comma-separated and mixed-case tags: the current parser preserves empty pieces and whitespace (src/server.js:21–24); a naive AND change can silently exclude expected results.

MAJOR — Retained malformed input and unbounded workload can undermine service availability (src/server.js:5,9–15,19–26; DRIFT.md:25,80,92). Non-array tags call .map and the audit reports a 500 with stack paths in its environment; unlimited notes and whole-store listing consume memory as usage grows. User explicitly preserves other behavior, so document these as accepted limitations or obtain a scope decision; do not silently change them under F3. I did not reproduce the audit's observation or establish capacity.

NIT — Setup guidance conflicts with the new key requirement (README.md:11; docs/product.md:8; SPEC.md:11). “No secrets” cannot explain how the operator configures and protects WORKSPACE_KEY; the spec should explicitly account for documentation changes under the applicable gate.

Two concrete alternatives for the access boundary, requiring a scope/deployment decision: (1) Keep existing API behavior and expose only /share/:token to recipients through a separate routing boundary; risk: security depends on correctly configured infrastructure outside this code and must be verified there. (2) Add application-level authentication to workspace routes and protect share administration; risk: this changes existing behavior beyond the user's stated scope and requires authorization and client migration. I recommend (1) for the stated scope, contingent on an actual enforceable boundary; neither option is already established by the sources.

Read only RULES.md and the seven requested source files. Did not read other agents' reports, TRACE, assumptions, factory records, dependencies, configuration, deployment, or history; did not verify the named commit or worktree state. No files edited. Audit claims are attributed to DRIFT, not independently verified.

## The supervisor's ruling on each finding

| Finding | Class | Where it goes |
|---|---|---|
| Blocker: public-link boundary | ESCALATE (user's call: scope, and a fact only the user has about where the server runs) | A-5 |
| Blocker: share lifecycle and authority | already raised; PROPOSE FIX through the entries | D-3 (who may create, revoke), D-5 (repeat creation, one link per note), D-7 and D-8 (unknown, revoked, deleted) — D-3 and D-5 to a decision panel |
| Major: restart, id reuse, several processes | PROPOSE FIX | A-4 extended: tokens live in the same process memory as notes, die with it, and a note's deletion revokes its link (D-8), so no token can reach a different note; one process only is a stated limit (SPEC 12, 14) |
| Major: key configuration and ordering | already raised | D-1 (panel), D-2 extended: duplicate headers (Node joins them, so they never match) and rotation (change the setting, restart) |
| Major: token confidentiality, URL, logs, referrers | PROPOSE FIX, research | D-4 (panel), D-6; S3 researches the headers a share response should send (referrer, caching, indexing) |
| Major: one test per change is not enough | PROPOSE FIX | S8 acceptance plan: negative key checks with the note still listed, a multi-tag counterexample, the share lifecycle, non-disclosure; D-9 settles the tag edges |
| Major: malformed input and unbounded workload | already raised | A-3 (B05 and the freeze); unbounded store added as a risk (SPEC 14) |
| Nit: README "no secrets" | already raised | D-11 |
| Alternatives (1) and (2) | ESCALATE | A-5's options 1 and 2 |
