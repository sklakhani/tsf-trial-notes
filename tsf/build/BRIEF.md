# Epic brief — notely, cycle 1 (gate 1, specification r4)

Written by the supervisor at B1 from `tsf/spec/SPEC.md` r4 (blob `53eb194`). One page, for orientation only; the specification governs.

## What

notely is "A tiny notes SaaS" (`README.md:3`): an Express 4 HTTP JSON API that keeps one workspace's notes in memory (`docs/product.md:3`; `README.md:11`). `docs/` is its source of truth. This cycle brings the code in line with `docs/product.md` and builds its planned feature, and changes nothing else:

1. **Deleting needs the workspace key.** `DELETE /notes/:id` requires `X-Workspace-Key` matching `WORKSPACE_KEY`, else `401` and nothing deleted (`docs/product.md:8`; SPEC §6.1).
2. **The tag filter is AND.** `GET /notes?tags=a,b` returns only notes carrying every listed tag (`docs/product.md:12`; SPEC §6.2).
3. **Public share links (F3).** Create, read and revoke an unguessable link to one note (`docs/product.md:14–17`; SPEC §6.3).
4. **A malformed `tags` value answers 400** `{"error": "invalid tags"}` instead of a 500 with a stack (A-3 option 2; SPEC §6.4, R-56).

Plus SPEC §3's five changes to `README.md` and `docs/product.md`, each landing with the ticket that builds what it describes.

## Who is affected

- **Workspace callers**: anyone who reaches the API; they create, list, filter, share and revoke without a key, as today (A-2, A-5, D-3).
- **The operator**: runs the process, sets `WORKSPACE_KEY`, and puts the external boundary in place (A-5; SPEC §16). Old delete clients must start sending the key.
- **Link readers**: people outside the workspace holding a `/share/<token>` link; they see that one note, read-only, until it is revoked, the note is deleted, or the process restarts.

## Why now

The user chose it (A-1, run 2): "Make the code match docs/product.md … And build F3, the public share links. Nothing else changes." Today the code deletes without a key and matches tags with OR, contrary to the source-of-truth document, and F3 is planned but not built.

## Broadly in scope / out

- **In:** SPEC §4.1, IN-1 to IN-9 — the 58 Must and Should requirements of r4 (20 Must, 38 Should), with tests for every criterion and the document changes.
- **Out:** accounts, keys on any route other than delete, persistence, the network boundary itself, new dependencies, a Node upgrade, and every other existing behaviour (SPEC §4.2). Later items (SPEC §4.3) are not built.

## Constraints that shape the build

No new dependency and no protected file changed (RULES §4; SPEC §13.1). Only vetted commands, in the clean environment and the loopback-only namespace (RULES §5). No pull requests and no CI in this trial (the user's override); each ticket is a pushed `tsf/t/` branch the user merges with a merge commit.
