# notely — specification, cycle 1

Revision: draft (not yet frozen). Product baseline: `main` at `6483897296073e80c839399b5d5ac68f472f01cb`. Every requirement traces to the input or to a numbered entry in `tsf/spec/TRACE.md`.

## 1. Summary

**What this cycle is for.** It was the factory's assumption A-1 (`tsf/ASSUMPTIONS.md`), and the user has since chosen it: "options 1 and 3 together ... Make the code match docs/product.md: deleting a note needs the X-Workspace-Key header and returns 401 without it or with a wrong one; the tag filter matches notes that carry every listed tag. And build F3, the public share links. Nothing else changes: the other behaviours stay as the code has them for now, and the specification will decide the details I have not." (`tsf/source/2026-12-10-run2-A1-answer.md:12`, 2026-12-10, run 2).

notely is "A tiny notes SaaS" (`README.md:3`) that "stores short notes for one workspace" (`docs/product.md:3`): an HTTP JSON API, with notes kept in memory and lost on restart (`README.md:11`). `docs/` is its source of truth (`README.md:3`). This version makes three changes and nothing else (A-3):

1. **Deleting a note needs the workspace key** (`docs/product.md:8`): the `X-Workspace-Key` header must match the server's `WORKSPACE_KEY`; otherwise 401, and nothing is deleted.
2. **The tag filter matches every listed tag** (`docs/product.md:12`), not any of them.
3. **Public share links** (`docs/product.md:14–17`): a note can be given a link with an unguessable token that shows that one note to anyone holding it, until the link is revoked.

It is for whoever keeps notes in the workspace, for the operator who runs the server and holds the key, and for people outside the workspace who are sent a link (A-2). It works when each of the three changes can be shown by a test that fails on today's code, and everything else behaves as before.
