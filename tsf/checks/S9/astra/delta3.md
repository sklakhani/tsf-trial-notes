# S9 blessing fix delta — Astra

Compared records `3f84f7a..ab1a37a` SPEC with the blessing report and ruling, and read the affected sections. Findings are reasoned; I did not run a proxy, product or tests.

| Ruling PROPOSE FIX | Verdict | Evidence |
|---|---|---|
| R-36.5 vs R-70 | **PASS** | §6 restricts the combined pre-route three-header code to `/share/`; R-70's separate no-store remains allowed on the POST. |
| Demonstration key environment | **FAIL** | §15.3's added sentence distinguishes the processes, but its opening still requires a key on the process; F1. |
| Boundary matching and outside checks | **FAIL** | §16 gives a decoded-prefix rule and examples, but does not specify path normalization consistently or test an encoded live token and HEAD; F2. |
| Only configured secret | **PASS** | §§2, 8 and 17 distinguish the configured key from bearer secrets. |

**Scope: PASS.** The specified diff contains the revision line and the four ruled fixes; no other changes found. A-5 remains the user's unreviewed call; these checks do not establish a real deployment boundary.

## Defects

**MUST FIX F1 — §15.3 opening versus step 0.** The opening still directs starting the server “with `WORKSPACE_KEY=tsf-local-<worktree name>`”, while the new paragraph and step 0 require that first process to omit the variable. **Exact fix:** replace that opening phrase with “using the process-specific environment below”; retain the explicit unset first process and fake key for later processes.

**MUST FIX F2 — §16 step 2 boundary matching.** A decoded-string prefix alone is insufficient when an intermediary and backend normalize dot segments, encoded separators or repeated decoding differently: e.g. an apparently `/share/`-prefixed request can be forwarded to a different backend path after normalization. It also claims the app matches the decoded prefix, although §13.2 specifies the prefix on the path and D-6 describes decoding the token parameter. The outside examples do not actually exercise a percent-encoded live token or HEAD. **Exact fix:** require the operator to reject ambiguous encodings and dot segments, and to verify that proxy and app agree on the effective forwarded path before permitting only GET/HEAD to the intended `/share/` route; do not claim a universal decode-all prefix matches Express. Add external checks for a live token with one letter percent-encoded, HEAD of a live URL, and refusal of a traversal/encoded-separator attempt targeting `/notes`; retain existing case, trailing-slash and workspace-route checks. The exact proxy rules remain an operator responsibility and must be verified for the deployed proxy.

## Checked and not checked

**Ran:** read the named report and ruling, the specified read-only Git diff and SPEC snapshot, and Git whitespace check for this report. **Reasoned:** all verdicts and normalization risks. **Not run:** product, demo, proxy, external checks, CI or network tests; no records or product files changed.
