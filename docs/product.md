# Product: notely

Notely stores short notes for one workspace.

## F1. Notes (built)
- `POST /notes` with `{"text": "..."}` creates a note; returns `{id, text, tags}`.
- `GET /notes` lists all notes, newest first.
- `DELETE /notes/:id` removes a note. **Deleting requires the header `X-Workspace-Key` matching the server's `WORKSPACE_KEY` env var; a missing or wrong key returns 401 and deletes nothing.**

## F2. Tags (built)
- `POST /notes` accepts optional `"tags": ["a","b"]` (lowercased on save).
- `GET /notes?tags=a,b` returns only notes carrying **every** listed tag (AND match).

## F3. Public share links (planned, not built)
- `POST /notes/:id/share` returns `{url}` with an unguessable token.
- `GET /share/:token` returns the note read-only, no other routes exposed.
- Revocation: `DELETE /notes/:id/share` invalidates the token.
