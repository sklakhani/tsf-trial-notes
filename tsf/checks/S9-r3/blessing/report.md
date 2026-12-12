# S9 (r3) blessing

Agent `cebf69f9-e5c4-41e7-ad3e-54bde2fb802d`, codex `gpt-6.1-terra` high, frozen r3 at `2b01be7`. Its first report said its read was truncated and asked not to be treated as a blessing; it was asked once more, and this complete report replaces it. Saved word for word.

---

Independent review, replacing my incomplete report.

Read verification: I ran one separate, untruncated sed command for each SPEC.md range: 1–150, 151–300, 301–450, 451–600, 601–750, 751–900, 901–1050, and 1051–1137 (last command requested through 1200). I read every line in each range. In the preceding turn I ran and read RULES.md, TRACE.md, docs/product.md, and README.md and ran git rev-parse HEAD, which returned 2b01be7ec8f831cd15b6803dbec9f057fe7339fe. No code, other reports, research, decision, assumption or source files were read; no tests or product code ran, no external research was done, and no files were edited. All assessments below are reasoned from the specified documents; prior observations they quote were not independently verified.

What the specification proposes

A small, single-workspace HTTP JSON notes service retains its existing in-memory behavior, changes delete to require a workspace key, changes tag search to require every listed tag, adds public read-only bearer links, and replaces malformed-tag failures with a defined 400 response while preserving other old behavior. Must and Should are both required now; durable storage, additional authentication and other enhancements are Later or out (§1 lines 17–28; §4 lines 108–145; §6 lines 250–255).

How the product works

An operator starts one process, sets a key, publishes a public origin and provides a separate HTTPS boundary. A workspace caller creates notes and lists or filters newest-first notes without a credential. Tags are lowercased, query pieces are not trimmed, and all requested tags must match. A holder of the valid key deletes notes; missing, wrong, duplicated or unusable keys fail closed. A caller creates at most one active share per note and prefixes the returned path with the public origin. A reader with its random token receives only that note as JSON. Revocation, deleting the note, or restart removes the live association; no expiry exists. Restart also loses all notes, and key rotation requires restarting. Malformed tags return 400 without consuming an id. No accounts, UI or persistent store are included (§5 lines 151–245; §7 lines 601–631; §8 lines 635–674).

Would I build from it on a project I care about? No, not as a product-ready specification as it stands. The main behaviors are unusually concrete, and the boundary and data-loss decisions are explicitly attributed to the user; the following are my independent concerns, not claims that those decisions were unapproved.

Blocker — The privacy promise is conditional on infrastructure outside the delivered system, with no demonstrated boundary or HTTPS. The application intentionally leaves list, create, and link management open to anyone who reaches it; direct access exposes all notes and allows creating/revoking links. A long proxy checklist is provided, but no deployed configuration or end-to-end proof is part of acceptance. This blocks my release for a product that holds private notes, even though the spec states the user chose this deployment split (§7.2 lines 605–622; §15.4 lines 1055–1060; §16 lines 1101–1104).

Major — Key rotation or process restart destroys every note and link, and there is no import, backup or migration route. Telling an operator to save GET output leaves no specified way to restore the data into the product with its identities and sharing state. This is an explicit chosen scope, but I would not treat a notes product as ready for use without a resolved recovery procedure (§5.2 lines 178–185; §8.3 lines 663–665; §16 line 1106).

Major — Existing malformed JSON and old-route path decoding intentionally retain stack pages and potentially input fragments/server paths; the spec requires status-only controls rather than asserting safe bodies. The user chose the narrow tags fix, so this is a knowingly retained exposure, not an ambiguity about scope (§5.2 lines 168–170; §8.2 lines 657–660; §15.2 R-38.4/R-71.3 around lines 1000–1020).

Major — A 1001-parameter filter can silently omit a requested tag and broaden results. The specification says to preserve the parser behavior while explicitly saying it is not promised for every input, so a client cannot rely on all requested terms being enforced. Refusal is Later (§6.2 line 376; §4.3 line 145; §5.3 lines 211–216).

Major — The freeze delegates unspecified old behavior to the current implementation while promising only observed examples for unusual inputs. A team given only the specification cannot determine every result for such requests, yet is also told every other old behavior stays as code has it. This directly reduces confidence in the requested self-contained build (§4.1 line 117; §5.3 lines 211–216; §6 line 266; §13.2 lines 763–769).

Major — The acceptance plan masks share-handler faults as the same 404 as missing content and does not specify a diagnostic signal. A random source or store failure can look to users and operators like a revoked or nonexistent link; the injected store can also throw partway with no consistency guarantee. This is chosen behavior, but operationally makes failures hard to identify and recover (§6.3 R-38 lines 456–461; §13.2 lines 751–755, 786–791).

Nit — The specification defers the precise makeApp injection interface to a future ticket despite prescribing its names and requiring injectable store/random faults. This is enough for a ticket author to choose, but not enough for independent builders to agree on the interface given only the specification (§13.2 line 734 and lines 751–755).

Nit — §7.2 says whether the boundary forwards HEAD is not established, while §16 directs it to forward HEAD. The operator checklist is explicit, so the discrepancy need not block implementation, but the access narrative is stale (§7.2 around lines 616–622; §16 lines 1103–1104).

Confidence: 72/100, reasoned, for a competent team with only this specification building what the user means without returning with a product question. It would build the in-memory JSON API and three share routes with a separately managed public boundary. The first product guess is how an operator is supposed to preserve and restore notes on restart: saving GET output is mentioned, but restoration and identity/link consequences are not specified (§8.3 lines 663–665; §16 line 1106). Three principal constraints on confidence: unspecified frozen input behaviors, dependence on an unverified external privacy boundary, and data recovery/rotation that is left to the operator. To raise the number I would move the nonessential legacy-behavior compatibility edges (hexadecimal IDs, non-string tag coercion and the 1000-parameter truncation) to Later, subject to user approval, and make the narrowed behavior explicit; then 79/100. Moving scope alone does not resolve the boundary or recovery concerns (§6.1 R-13 around line 347; §6.4 R-44 around line 496; §6.2 line 376).

Expected Must and Should scope: 5 tickets, reasoned estimate: keyed delete/startup; AND filtering; malformed tags and controls; share-link lifecycle/router/headers; independent acceptance and handoff. Documentation and tests travel with their feature tickets as required (§3 lines 72–101; §15.5 lines 1066–1073). These are planning units, not a claim that tickets already exist.
