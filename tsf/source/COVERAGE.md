# COVERAGE.md — what the input covers, section by section

For each of the specification's seventeen sections: do the repo's documents (`README.md`, `docs/product.md`, the commit message) cover it fully, partly or not at all; and does the code agree, disagree, is it absent, or was it not checked. Read, not run, at `6483897296073e80c839399b5d5ac68f472f01cb`. Where the input is thin the stages decide and record; where it is full they keep and check.

| # | Section | Documents | Code | Notes |
|---|---|---|---|---|
| 1 | Summary | Partly | Agrees | README: "A tiny notes SaaS"; product.md: "stores short notes for one workspace". Who it is for and why: not said. |
| 2 | Users and roles | Not at all | Absent | No user, account or role exists in documents or code. "one workspace" implies a single tenant; `X-Workspace-Key` implies an operator who holds a key. |
| 3 | Baseline | Partly | Disagrees | product.md marks F1, F2 built and F3 planned. Code disagrees on F1 (no key check on DELETE) and F2 (OR, not AND). The commit message names both drifts. |
| 4 | Scope | Partly | — | F3 "planned, not built" is the only forward-looking statement. Nothing says what this run is for. |
| 5 | Flows and screens | Partly | Agrees for F1/F2 | Routes and responses are given; there are no screens (an HTTP API only), no failure steps except 401 on DELETE and "no other routes exposed" on share. |
| 6 | Requirements | Partly | Disagrees (2 of 6 statements) | product.md's bullets are near-requirements with observable results, no ids or priorities. Error cases (400 on empty text, 404 on unknown id) exist in code but not in documents. |
| 7 | Accounts and access | Partly | Disagrees | Only `X-Workspace-Key` against `WORKSPACE_KEY` for DELETE. Code reads no such variable. No sign-up, sign-in, roles. |
| 8 | Data | Partly | Agrees | Note `{id, text, tags}`; in-memory, resets on restart (README). Share tokens for F3 implied. Nothing on retention, deletion beyond DELETE, personal data, migration. |
| 9 | Money | Not at all | Absent | Nothing charged; "SaaS" in name only. |
| 10 | Outside services and background work | Fully (negative) | Agrees | README: "No external services, no secrets." Code calls nothing. |
| 11 | Quality | Not at all | — | No targets. "unguessable token" (F3) is the only quality-like word. |
| 12 | Constraints | Partly | Agrees | Stack: Node 22, Express 4, ESM, Node's test runner; CI on pull_request; no database. No law, licence or cost statement. |
| 13 | Technical approach | Partly | Agrees | The code is the approach: one file, in-memory arrays. |
| 14 | Risks and limits | Not at all | — | |
| 15 | Acceptance | Partly | Partly | Three tests exist; none covers the key check, the AND match, 400, 404 or F3. |
| 16 | What the build needs | Partly | Agrees | README: node, npm; `PORT`. `WORKSPACE_KEY` would be needed by the documented F1. |
| 17 | Glossary | Not at all | — | Terms: workspace, note, tag, share link, token, workspace key. |
