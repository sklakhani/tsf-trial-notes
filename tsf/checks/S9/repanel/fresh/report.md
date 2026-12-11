# Fresh reader report

## What it proposes

- **§1 Summary:** Keep a small, single-workspace, in-memory HTTP API, add a delete key, make the tag query require all requested tags, and implement share links; leave other behavior alone.
- **§2 Users:** Workspace callers use open workspace routes, an operator sets the key and network boundary, and external readers possess links. These roles are capabilities, not authenticated identities. The external boundary is an unreviewed assumption.
- **§3 Baseline:** The docs and application disagree on the delete key and tag filter, and F3 is missing. The spec gives exact documentation edits to accompany implementation.
- **§4 Scope:** Build the three changes and their specified edges and tests; exclude accounts, persistent storage, deployment, dependencies and unrelated fixes. Record validation, rate limits, expiry and multiple shares for later.
- **§5 Flows:** The operator starts the process, establishes the boundary, deletes with a key and rotates it by restarting. A caller creates, lists, filters and shares notes, sends the public address plus path, and revokes links. A reader gets one note and loses access on revocation, deletion or restart.
- **§6 Requirements:** Must and Should are both required; Later is illustrative. Criteria specify key checks and failures, tag parsing and AND matching, share issuance, use and revocation, frozen old behavior, and exact doc changes.
- **§7 Access:** No accounts, sign-in, ownership or per-user revocation exist. Access is based on network reachability, key possession and a bearer link; the assumed boundary protects unkeyed routes.
- **§8 Data:** Notes have an id, text and tags; a process keeps notes, IDs, live link associations and key material in memory. Restart loses them; external copies and logs are outside the store. No backup or migration is supplied.
- **§9 Money:** No billing features are specified. External operation and any associated costs belong to the operator.
- **§10 Services:** No runtime external service or background jobs are specified. The product responds with JSON; infrastructure, installation and CI are separate concerns.
- **§11 Quality:** Acceptance requires the criteria and checks, with explicit limits on what tests, randomness, output capture and headers establish. No speed, availability or accessibility target is invented; an advisory lookup is dated and conditional.
- **§12 Constraints:** Keep the existing Node/Express stack and dependencies, obey factory execution controls, and recognize that deployment, legal duties and product licensing are unresolved.
- **§13 Approach:** Keep a per-instance factory and notes store; use a separate two-index live-link store, injected test seams, digest comparison, and a synchronous share router before the JSON parser. Tests use isolated HTTP, fault injection and spawned processes; prior experiments are not candidate evidence.
- **§14 Risks:** Boundary failure, shared key exposure, non-expiring links, loss on restart, frozen errors, unbounded storage, support, legal and licensing concerns have named owners; none is accepted merely by documenting it.
- **§15 Acceptance:** Map each required criterion to a test, inspection or person-step; run candidate and baseline checks, a vetted demonstration and document diffs; disclose unverified production conditions.
- **§16 Handoff:** The operator must decide access policy, run and secure infrastructure, manage the key, decide about data loss, legal duties and licensing, and run CI. The factory does not deploy.
- **§17 Glossary:** Defines core entities, roles, link state, the freeze, source references, link store and acceptance check labels.

## How the product works as described

A caller posts nonblank text and optional tags; the server assigns an ID, preserves text, stringifies and lowercases tags, and lists newest first. A nonempty query matches all comma-separated tags, preserving spaces and empty pieces. Delete checks one matching usable workspace-key header before looking up the note; failures return 401 and preserve it. A missing or invalid configured key disables deletion but does not stop the service.

A caller with workspace-route access posts a note ID to obtain a relative share path. The first request creates a random token, another returns the existing one, and the caller prefixes the operator's public address to send it. A reader receives only that note's id, text and tags. The link ends on revocation, note deletion or restart; forgotten token values can recur by chance. No app-level account prevents a reader from calling other routes: the operator must restrict access at an external HTTPS boundary. A restart also deletes all notes, including when rotating a key. All paraphrases and findings are reasoned from documents, not runtime results.

## Undefined terms and assumed knowledge

- **Major — §13.2:** The factory must report that a key is unusable to the entry block, but neither this section nor §6 specifies the reporting interface. The same section defers the `makeApp` option/store interface to a ticket not supplied here. A builder must guess an interface or wait for that ticket.
- **Major — §15.3:** “wait for its listen line” gives no timeout or early-exit handling; a failed start can leave the demonstration waiting indefinitely. How long to wait and how to record startup failure is unspecified.
- **Major — §§7.2, 16:** “workspace's own people” and the means of distinguishing them at the external boundary are not defined. The operator must select an access mechanism and verify path normalization across proxy and app; the spec assigns that work externally but cannot establish the assumed privacy on its own.
- **Nit — §§2, 5.2, 7.2, 17:** Some descriptions say only GET is public; §§3 and 16 say GET and HEAD, while §7.2 says whether HEAD is forwarded is not established. A reader must reconcile conflicting boundary descriptions.
- **Nit — §15.2 X-2 vs §13.2:** X-2 names `makeApp({key})`, while the specified option is `workspaceKey`. A test author must guess which name controls.
- **Nit — §13.6:** “Both” experiments is stale after a third experiment is introduced. The cited x12 record differs from the stated full record location; no result is claimed independently verified here.
- Other project-specific terms central to the behavior are defined in §17 or explained at their first use; this is a reading judgment, not a claim that general HTTP/Node terminology is taught.

## Questions before building or handing off

- **Major — PRODUCT — §§2, 4.2, 16:** Has the user accepted A-5's external boundary and the open create/list/share-management routes, or chosen the keyed alternative? The spec itself says this choice is urgent and unreviewed and it changes requirements.
- **Major — PRODUCT — §§7–8, 14, 16:** Has the user accepted one shared link per note, no expiry, unrestricted sharing within the boundary, and total data loss on restart? These are explicit defaults but remain subject to the user calls identified in the spec.
- **Major — TECHNICAL — §§13.2, 15.2:** What exact option and injected-store method signatures and return values will the ticket fix, and how does the entry block receive key-validity status? The current spec assigns names and semantics but does not fix the interface.
- **Major — TECHNICAL — §15.2 X-2:** Should the test pass `workspaceKey` as §13.2 requires? Using `key` tests the unset-key path instead of the intended usable key.
- **Major — TECHNICAL — §§6.1 R-6.1, 13.2:** How can review verify that the handler hashes the configured key as R-6.1 literally requires while the factory retains only its digest? Is precomputing the key digest at factory creation the intended equivalent?
- **Major — TECHNICAL — §§6.3 R-36.5, R-70, 15.2:** Does “none of the three headers” on POST share in the R-36.5 evidence mean no middleware-added headers, with the separately required `Cache-Control: no-store` allowed? Read literally the acceptance test forbids a header required by R-70.
- **Major — TECHNICAL — §§7.2, 16:** Which deployed boundary and normalization rules will enforce the intended route/method restriction, including case, trailing slash and encoded paths? This is an operator handoff decision; no deployment choice is available here.
- **Nit — TECHNICAL — §15.3:** What timeout and cleanup behavior should the demonstrator use when the listen line never appears?

## Coverage and verification

Ran `wc -l` (1,096 lines), and read every line of SPEC.md in separate calls, ranges 1–80, 81–160, 161–240, 241–320, 321–400, 401–480, 481–560, 561–640, 641–720, 721–800, 801–880, 881–960, 961–1040, 1041–1096. No range output was cut. **Yes, I read every line of SPEC.md**, and read all 81 lines of TRACE.md on the preceding turn. Also read RULES, README, product docs, server, existing tests, package.json and CI. I did not read package-lock.json, RESEARCH.md, DRIFT.md, decision/assumption entries, or any other reports; therefore this is not a whole-cited-document audit. No product tests, commands from the product, external research, deployment, production boundary or CI were run or verified. Prior observations in SPEC are reported as claims, not independently verified.
