# What it proposes

Extend the existing single-workspace, in-memory JSON API with key-guarded deletion, AND tag filtering, and bearer-token share links, while preserving the other existing behavior. Both Must and Should are required. The operator supplies an external access boundary and HTTPS; restart loses notes and links.

# How the product works as described

A workspace caller creates and lists notes without a key and filters by every supplied tag. An operator sets a shared key; a matching header allows deletion, which also ends the note's share. A caller may create or revoke a single live share for a note without a key. The create response gives a relative path, which the caller joins to a published public origin. Anyone with the link can read the one note until revoked, deleted, or restarted. The external boundary is supposed to expose only share reads to outsiders. Invalid key configuration disables deletion but does not stop the server.

# Findings

This is a partial review, not a blessing. I would not build from it yet.

- **Blocker — unreviewed access model: SPEC §§2, 4.2, 7.2, 16.** A-5 is explicitly an urgent user call not yet reviewed, but it governs whether all workspace reads and share management are unauthenticated behind an external boundary or require a key. Those alternatives produce materially different products and privacy guarantees. The named boundary is not built or verified. Resolve the user's choice before treating R-22 and the access table as settled.
- **Major — contradictory header review: SPEC R-36.5 and R-70; §15.2 R-36.5.** R-36.5 says the three headers are set on no other path, while R-70 requires Cache-Control on POST /notes/:id/share. The acceptance map acknowledges the exception but §6 says it governs. A literal reviewer can reject the required implementation; clarify whether the restriction concerns the combined middleware or each header.
- **Major — demonstration cannot run as written: SPEC §15.3 opening and step 0.** The setup says start the process with WORKSPACE_KEY set, but step 0 requires starting without a key. A tester must infer an exception to the stated command. State the distinct environment for each process.
- **Major — external routing contract omits normalization: SPEC §§7.2, 13.2, 16.** Public share routing accepts case variants, percent-encoded token characters and trailing slash, but the operator boundary has only a broad path-level instruction. Proxy and application normalization may disagree; a deployment can expose workspace routes or block valid links depending on implementation. Specify an enforceable matching contract and external negative tests, including encoded and case-variant paths.
- **Nit — misleading credential inventory: SPEC §2 operator and §17 workspace key.** It calls WORKSPACE_KEY the only secret although share tokens are bearer secrets (§8.1). This can mislead logging and handling decisions.

# Review coverage and limits

Ran: read the standing brief, RULES, TRACE, README, docs/product.md, src/server.js, test/notes.test.js, package.json and CI. SPEC was requested in separate 80-line shell calls (1–80, 81–160, 161–240, 241–320, 321–400, 401–480, 481–560, 561–640, 641–720, 721–800, 801–880, 881–960, 961–1040, 1041–1097); combined output was truncated. Re-read 201–400, 401–640, 641–880 and 881–1040; the first and final portions were visible in the original output. I cannot certify that every line of SPEC was read: the exact point of truncation in 161–200 was not independently checked. I did not read RESEARCH.md, DRIFT.md, package-lock.json or cited individual decision/assumption entries. I did not open other checks or source records. No tests, product code, external research, or CI ran. Findings and estimates are reasoned from the material actually read; they are not runtime verification. This incomplete coverage prevents a complete list of findings or a reliable blessing.

# Assessment

**55/100** (provisional, limited by incomplete reading). A team would build an in-memory API with protected delete, AND filtering and revocable bearer links. The first product question is whether the operator can and will provide the assumed boundary, or whether workspace routes must require the key. The three largest confidence limits are that unreviewed access choice, the boundary's unspecified normalization contract, and this review's incomplete coverage. I would move the exact preservation of malformed-input 500s and framework-identifying headers (R-48, R-49, R-52) to Later, subject to the user's freeze decision; this would reduce incidental coupling, but would not resolve the access question. After that change alone: **58/100**. Estimated Must and Should scope: **3–5 tickets**, depending on how testing and cross-feature share cleanup are divided.
