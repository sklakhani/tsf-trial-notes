# S5 draft note — Astra

Read records commit 4356585 inputs and S4 ruling; wrote only SPEC sections 7–9 on a copy of its SPEC. D-5's revoked-token retention was ambiguous: I asked the supervisor, who ruled in D-5 at records 7c3a775 that revoked tokens are forgotten, live collisions redrawn and later reuse negligible rather than impossible. I read that entry only at the newer commit; the SPEC base remains 4356585. A-5's HTTPS boundary and A-2/A-3/A-5 user calls remain unreviewed assumptions, not claims the factory has configured or verified a boundary.

Reasoned from input: note and tag data may be personal depending on content; bearer links and key are sensitive; costs may arise externally, but no price or provider is specified. The input does not settle external log or recipient-copy retention, or exact internal share-association representation, so the draft leaves those unspecified. A restart-based deployment loses in-memory data; other deployment methods were not inferred. No new requirement, product code, TRACE row, deployment, external research or test was added. Earlier runtime and external-source observations are attributed to their records, not rerun here.

Checked: source and decision text, section replacement boundaries and pre-commit scope/secret scan. Not checked: a deployed boundary, operator infrastructure, actual note contents, external copies or actual costs; no runtime test was run.

## Fix round 1

Applied supervisor ruling items 1–11 to sections 7–9, starting from records SPEC `729beded979dfa10af5a264bb4fb9015f1664bcc`. Added limits and key guidance, unreviewed call labels, separate operator/key-holder actions, D-13 HEAD/OPTIONS behavior, app logging and data-lifecycle limits, the reasoned malformed-body caveat, and §16 operator matters. Cites D-5 directly. No other SPEC section is changed here; S4 handles its own D-5 and D-16 updates.

**Reasoned, not run:** malformed JSON can include input fragments in the error; no product execution was performed. **Read:** the ruling, two checks, and changed entries D-1, D-13, D-16, D-17 and A-4. **Not checked:** deployed infrastructure, outside logs, actual user data or costs; no new external facts fetched. Section boundary comparison and pre-commit keyword scan are recorded in handoff.
