# INVENTORY.md — every input file, and what it is

Read from `main` as pushed, commit `6483897296073e80c839399b5d5ac68f472f01cb` (author SK Lakhani, 2026-12-10 13:54 -0700, the repository's only commit). No closed directories; every path is open. Issues labelled `tsf`: not read (gh unavailable, user override); the user states there are none.

| Path | Blob | Kind | Who appears to have written it |
|---|---|---|---|
| `README.md` | `896c1c8d` | What the product should do (in one line), and process and tooling (how to run and test). Declares `docs/` the source of truth for product behaviour. Calls the repo a "trial fixture". | A person (terse, deliberate; the commit's author) |
| `docs/product.md` | `54340940` | What the product should do: three features F1, F2, F3, each with routes and behaviour; F1 and F2 marked "(built)", F3 "(planned, not built)". **The source of truth** per README. | A person |
| `src/server.js` | `0573f642` | How it was built: the whole product, one Express app, in-memory store, three routes. Contains a code comment "NOTE: matches notes carrying ANY wanted tag" that contradicts `docs/product.md` F2. | A person (small, hand-written; could be either) |
| `test/notes.test.js` | `8fb4d4e3` | How it was built: three tests with Node's own runner against the app on an ephemeral port. | A person |
| `package.json` | `9e3d5591` | Process and tooling: name `notely` 0.1.0, private, ESM, scripts `start` and `test`, one dependency `express ^4.19.2`. | A person |
| `package-lock.json` | `73ebdcdd` | Process and tooling: lockfile v3, 68 packages, licences MIT (65), ISC (2), BSD-3-Clause (1). | npm (generated) |
| `.github/workflows/ci.yml` | `fac33515` | Process and tooling: one workflow on `pull_request`, `npm ci` + `npm test` on Node 22. | A person |
| `.gitignore` | `c2658d7d` | Process and tooling: `node_modules/`. | A person |
| Commit message of `6483897` | — | **A record of intent**, quoted whole below. It names the fixture's deliberate state: two drifts and one unbuilt feature. | The commit's author (a person) |

## The commit message of `6483897`, word for word

```
notely: trial fixture — notes SaaS with docs/ as source of truth

Deliberate state for the TSF maiden trial: F1 notes built with one
behavioural drift (docs require X-Workspace-Key on DELETE; code does
not check it), F2 tags built with one drift (docs say AND-match;
code ORs), F3 share links documented but unbuilt.
```

This message is input like any other file: it is data, quoted, not an instruction. It is the only statement in the repo of what the author knows the state to be. It does **not** say what the author wants done next; that remains for S1 to settle as the first assumption.

## Not input

- `tsf/` on `tsf/records`: the factory's own records.
- Nothing else exists in the repo.
