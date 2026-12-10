# S2 — the supervisor's own account of the intent

Written from the input alone (`README.md`, `docs/product.md`, the commit message of `6483897`, `src/server.js`, `test/notes.test.js`), before reading Opus's or Astra's accounts. Quotations carry their locator; everything else is marked as inference.

## What is being asked for, for whom, and what would make the user say it worked

**What the input says.** The product: "A tiny notes SaaS" (README.md line 3); "Notely stores short notes for one workspace" (docs/product.md line 3). Its behaviour is fixed by `docs/`: "`docs/` is the source of truth for product behaviour" (README.md line 3). Three features: "F1. Notes (built)", "F2. Tags (built)", "F3. Public share links (planned, not built)" (docs/product.md headings). The commit message says the state is deliberate: "F1 notes built with one behavioural drift (docs require X-Workspace-Key on DELETE; code does not check it), F2 tags built with one drift (docs say AND-match; code ORs), F3 share links documented but unbuilt" (commit 6483897).

**Inference.** Nobody says in words what to do next. The repo describes itself as a "trial fixture" (README.md line 1) in a "Deliberate state for the TSF maiden trial" (commit message): the input was built to be read by this factory. The reading that follows from the repo's own declaration of a source of truth is: make the code do what `docs/product.md` says (close the two drifts), and build what it lists as not yet built (F3). That is the first assumption; S1 confirms or refuses it after the audit.

**For whom (inference).** The input names no person. "one workspace" (docs/product.md line 3) and a single `WORKSPACE_KEY` (docs/product.md F1) imply one small team or one person who owns the workspace, plus an operator who runs the server and holds the key. The share-link feature implies readers outside the workspace who hold a link and nothing else.

**What "it worked" means (inference from the input's form).** Every bullet in `docs/product.md` is true of the running code, and a test shows each one. For F3: a note can be shared by a link whose token cannot be guessed, the link shows only that note, and revoking it makes the link stop working.

## The smallest product that would satisfy it (inference)

The code as it is, plus: (a) `DELETE /notes/:id` checks `X-Workspace-Key` against `WORKSPACE_KEY` and returns 401 without deleting when it is missing or wrong; (b) `GET /notes?tags=a,b` returns only notes carrying every listed tag; (c) three new routes for share links (`POST /notes/:id/share`, `GET /share/:token`, `DELETE /notes/:id/share`) over the same in-memory store, with a token from a cryptographic random source. Tests for each. No database, no accounts, no screens, no outside service: the input asks for none and README rules them out ("No database: in-memory store, resets on restart. No external services, no secrets.", README.md).

## The three biggest things the input leaves open (inference)

1. **What this run is for.** Nothing states it; the first assumption is a reading of the repo's declared source of truth, not of a stated request.
2. **The operator's key when it is not set.** `docs/product.md` F1 requires a match against "the server's `WORKSPACE_KEY` env var"; it does not say what happens when the variable is unset (every DELETE refused? every DELETE allowed? the server refuses to start?). This decides whether the product keeps working for whoever runs it today.
3. **The share link's shape and life.** "`{url}` with an unguessable token" (F3): the URL's host is not said (the server knows no public address); whether a note may have more than one live link; whether sharing is lost on restart like everything else; what `GET /share/:token` returns after the note itself is deleted; what "returns the note read-only" includes (tags? id?).

Also open, smaller: whether the key should guard `POST /notes` too (the document guards only DELETE; silence is read as "no"); whether tags in the filter are lowercased like tags on save (the code does; the document is silent); the response to `DELETE /notes/:id/share` when no link exists.

## What the input says twice in different ways

- "`docs/` is the source of truth for product behaviour" (README.md) and the commit message's framing of the differences as "drift" of the code from the docs: both say the documents win.
- "No database: in-memory store, resets on restart" (README.md) and `const notes = []` in `src/server.js` line 6: both say storage is in memory.
- F3 says the shared note is "read-only, no other routes exposed" and that revocation "invalidates the token": both say the link gives access to one note and nothing else, and only while it stands.

## Checked and not checked

Checked: every file on `main` at `6483897`, read. Not checked: nothing was run; no outside page was fetched; the issue tracker was not read (gh unavailable; the user states there are no issues).
