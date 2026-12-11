# Fresh reader report

All findings below are reasoned from the documents, not execution results. I ran no product, test, build, or network command. I verified the worktree HEAD with `git rev-parse HEAD` as b66c62d13220285e982a9ca4ef0a0cd02223b474. I did not verify deployed behavior, cryptographic properties, the cited experiments, or the source research. I read the standing brief, RULES, SPEC (with tool output truncated in the long sections), README, product document, server, tests, package manifest and CI. I did not inspect the full text of RESEARCH, DRIFT, TRACE or package-lock: their contents were passed to `/dev/null`, not read. I did not open any other checks, source, decisions or assumptions. Consequently this is a partial fresh-reader review, not a claim of an exhaustive reading or an exhaustive list of findings.

## What it proposes

Keep the existing in-memory, single-workspace notes API and its other existing behavior, but require a workspace key to delete a note, change tag filtering to require every requested tag, and add revocable public links to individual notes. Links and notes disappear on restart. The operator must arrange HTTPS and an external access boundary. The spec also proposes exact documentation updates and a detailed test and review gate.

## How the product works as described

The operator starts the server with a key. People able to reach the workspace routes create notes with text and optional tags, list them newest first, and filter by all specified tags. A key holder can delete a note; missing, wrong, repeated or unusable keys are rejected. A workspace caller can create a link to a note without a key, combine its returned path with the public address and send it to a reader. A reader receives that note as JSON. Re-sharing returns the same live link; revocation or deletion ends it, and restart clears all notes and links. The operator is expected to expose only the link-reading route publicly. A misconfigured boundary exposes the unprotected workspace routes.

## Findings: undefined terms and assumed knowledge

- **Major — SPEC §2, §7, §16, boundary:** “workspace's own people” and what authenticates or distinguishes them at the external boundary are not defined. The operator is told to enforce this distinction, but no criterion identifies an authorized caller or how an operator can determine the correct policy. This is an operational prerequisite, not an API implementation detail.
- **Major — SPEC §2, §4 OUT-4, §16, boundary verification:** The steps require the operator to configure a proxy/firewall, HTTPS and public route restrictions, but give no concrete deployment environment or enforceable configuration; the API itself listens broadly and workspace routes lack credentials. A reader must know how to implement and verify this independently, including path normalization and method handling.
- **Major — SPEC §2 versus §6 R-36 and §16:** “only GET /share/<token>” is the stated public boundary, while HEAD and OPTIONS behavior and headers are required and §15.3 asks to check them. Whether external HEAD and OPTIONS should be reachable is not explicitly settled. A gateway built from the first instruction can block requests a reader expects from the other sections.
- **Major — SPEC §13.2, app factory and injected store:** The prose says `makeApp(options)` accepts a key, random source and link store, but does not define concrete option names or the link-store interface and return contracts. Independent builder and test author must coordinate an interface not supplied by the specification.
- **Major — SPEC §13.2, startup warning:** The entry block must warn when the factory reports an unusable key, but the reporting interface is not specified. A builder must choose how to expose this status without exposing the key.
- **Nit — SPEC §13.2, test doubles:** “link and unlink operations” and “random-bytes function” describe roles but leave argument types, sync/async behavior, exception contract and return values implicit. The synchronous-handler approach narrows this, but does not define the boundary sufficiently for independently authored doubles.
- **Nit — SPEC §5.3 step 5:** “server's public address” / “public origin” is not defined as an exact URL format or joining rule. A trailing slash or base path could produce a different link when prepended to `/share/<token>`.
- **Nit — SPEC §15.2–15.5:** The labels I, V and P, candidate, baseline, gate and ticket depend on the factory workflow; their operational meaning is not established in the passages inspected. This finding is limited by the incomplete read noted above.

## Questions before building

- **Blocker — PRODUCT — SPEC §2, §4 OUT-2, §16:** Has the user actually approved A-5's open workspace routes behind an external boundary, or must the keyed alternative be built? The draft calls A-5 urgent and not yet reviewed while presenting its option 1 as the current build; the answer changes who can create, list, share and revoke.
- **Major — PRODUCT — SPEC §2, §6 R-36, §16:** Should public HEAD and OPTIONS requests reach the share path, or should the boundary allow GET only? What observable response should external callers receive for other methods?
- **Major — PRODUCT — SPEC §16:** Who counts as an authorized workspace caller, and how will the chosen boundary identify them? Without a decision the promised separation between workspace callers and link readers cannot be verified in deployment.
- **Major — TECHNICAL — SPEC §13.2:** What exact option names and synchronous interface will `makeApp` and the injected link store expose to tests? How does the factory communicate key usability to the entry block?
- **Major — TECHNICAL — SPEC §16:** What public origin and path-prefix rules will the deployment use, and what concrete external tests establish that path decoding, case variants and proxy routing cannot expose workspace routes?
- **Major — TECHNICAL — SPEC §15.3–15.5:** Who vets the candidate-specific client and startup commands, and where are their exact approved commands and assigned port recorded? The demonstration is required for done but depends on these inputs.
- **Major — PRODUCT — SPEC §16:** Is losing all existing notes on a restart-based upgrade acceptable, and how will the operator preserve any needed data? The spec clearly describes the loss but leaves the rollout decision to the user.

The remaining sections and cited documents must be read in full before this report can satisfy the requested exhaustive fresh-reader review. No claim is made that an unmentioned section was paraphrased or that no further questions exist.
