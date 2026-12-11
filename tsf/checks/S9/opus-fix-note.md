# S9 fix round: Opus (sections 2, 4, 5, 6, 13, 17 and TRACE)

**The fix list.** `tsf/checks/S9/fixes-opus.md` at records `35cf642`, read-only. Context, also read-only:
- `tsf/checks/S9/FINDINGS.md`;
- the D-4, D-6, D-7 and D-11 changes and the new D-23 to D-26 (`git diff b66c62d 35cf642 -- tsf/DECISIONS.md`).

**Base.** I started from the records `SPEC.md` and `TRACE.md` at `35cf642`.

**Untouched sections.** §1, §3, §7 to §12, §14, §15 and §16 are byte-identical to `35cf642`. I checked each with `diff` per section.

**Counts.** 71 requirements (Must 20, Should 39, Later 12). TRACE has 71 rows. Every §6 criterion id appears in TRACE (script check: none missing).

## Applied, item by item

| Fix-list item | Where | What |
|---|---|---|
| 1 (D-23) | §6.3, §13.2, §13.4 | **R-71** (Should) is added with R-71.1 (`GET /share/x/y` with the body `{` → 404 with the headers, no stack), R-71.2 (`PUT /share/T` with more than 102,400 bytes → 404 with the headers, not 413) and R-71.3 (control: `POST /notes` with `{` → 400). In §13.2 the parser step now reads "`express.json()`, skipped for any path under `/share/`, tested exactly as in step 1". The edge is stated. §13.4 gets a row with D-23 option B rejected. |
| 2 (item 5) | §6.1 R-14 | Retitled "Every 401 from `DELETE /notes/:id` carries …". Added **R-14.3** (wrong key), **R-14.4** (the header twice), **R-14.5** (an unusable key `" k"`), each with the exact body and header. |
| 3 (item 6 / D-4) | §2, §5.3 step 5 | The caller prefixes the **public** address the operator publishes (section 16). Behind A-5, it is not the address used to reach the API. |
| 4 (item 7 / D-24) | §6.3, §5.3 step 4, §13.2 | **R-70** (Should): R-70.1 (201) and R-70.2 (200) carry `Cache-Control: no-store`. The Referrer and Robots headers are not required there. |
| 5 (item 8 / D-25) | §13.5, §13.4 | The startup tests try 4301–4309 in order, moving on at `EADDRINUSE`, and fail only if all are taken or the child exits otherwise. This works in the namespace, under bare `npm test` and in CI. The one-file, one-after-another rule is kept. The §13.4 port row now cites D-25. |
| 6 (item 9) | §13.2 | The option keys are named `workspaceKey`, `randomBytes` and `linkStore`. The link store's four operations are named by meaning (look up a note by token; look up a token by note; link; unlink). "The exact interface is fixed by the ticket, under 'Interfaces fixed here'." |
| 7 (item 11) | §5.2 steps 1 and 3 | "Every delete **that reaches the route**". A new bullet lists the pre-route failures, as today: an undecodable id → 400 with a stack; a malformed or oversized body → 400 or 413. **Section 7 is not edited**: it is outside my sections, and FINDINGS assigns 7.3 to Astra. |
| 8 (item 13) | §6.5 R-54.1, R-55.1 | Each is a diff showing only section 3's changes 2 to 5, or change 1, word for word. I confirmed that §3 at `35cf642` numbers its changes 1 to 5. TRACE's R-54 and R-55 rows are updated, citing D-26. |
| 9 (item 15 / D-6) | §6.3 R-35, §5.4, §13.2 | R-35 is retitled to "the path, as Express decodes it, is exactly the issued token". Added **R-35.4** (one letter percent-encoded → 200) and **R-35.5** (trailing slash → 200). §13.2's Read and §5.4's edges say the same. |
| 10 (item 16) | §6 preamble, R-39.3 | Added "Where section 15 restates a criterion differently, section 6 governs." R-39.3 now carries the three headers (D-13). The alignment of §15 is Astra's. |
| 11 (item 19) | §13.4 | New row: one listener, separated by path at the boundary; a second listener or port for the public route is rejected (a new deployment surface, beyond the freeze; A-5 option 1 already gives a path-level boundary). |
| 12 (item 20) | §13.2, §5.3 step 4 | Wrong methods on `/notes/:id/share`: with a malformed path, the share router's 404 JSON (D-22); with a well-formed path, as today (the parser and the old app: 400/413 with a stack for a bad body, otherwise an HTML 404). |
| 13 (items 25–29) | §17, R-11, R-21, §5.2–§5.4, §13.2, §13.5, §13.6 | The glossary gains "Link store", "Assigned port range" and "X-n". **R-11.2** (a wrong key on a missing note → 401). R-21.1 sends no key (D-3). The edges are stated: `OPTIONS /notes/:id/share` → 200 `Allow: POST,DELETE`; a conditional GET may answer 304; a padded key header matches (Node trims it). §13.5 adds "New test files are named `*.test.js`". |
| 14 | TRACE | The R-11, R-14, R-35, R-54 and R-55 rows are updated. New rows R-70 and R-71. The locators now cite `35cf642`. Counts: 71 (Must 20, Should 39, Later 12). |

§4 also changed, as the fix list's ids require: IN-5 adds R-70, R-71, D-23 and D-24. IN-7 now reads "word for word as section 3 gives it, each change with the ticket that builds what it describes (D-11, D-26)".

## x12: the throwaway behind the new statements

**[ran]** 2026-12-11T01:05:17Z, exit 0.

- **Script:** `/tmp/claude-0/-root-work-tsf-wt-w-3-01-opus/d774af88-8844-4ce7-8a44-30c018920c42/scratchpad/expscripts/x12-d23.mjs`, outside the repo, never committed (rule 12).
- **Express 4.22.3**, from my worktree's vetted install.
- **Environment:** `env -i HOME=/root/work/tsf-wt/home/3-01-opus PATH=/usr/bin:/bin:/usr/sbin LANG=C.UTF-8 TMPDIR=…/tmp`. That is fewer variables than RULES §5.2 names: no git or npm variables, since neither ran. Run inside `unshare -n sh -c "ip link set lo up && node …"`.

**The layout:**
1. the D-13 middleware on `^/share/`, ignoring case;
2. the share router with its terminal handler, and `no-store` on create;
3. `express.json()` skipped for `^/share/`;
4. a minimal old `POST /notes`, and a `DELETE /notes/:id` that echoes the key header;
5. the default handler.

Requests went through `node:http`.

**Seen** (stdout, condensed):

| Request | Status | D-13 headers | Stack in body |
|---|---|---|---|
| `GET /share/x/y`, body `{` | 404 (Express HTML) | present | no |
| `PUT /share/T`, 102,409-byte body | 404 (Express HTML) | present | no |
| `POST /notes`, body `{` (control) | 400 | absent | yes |
| `POST /notes`, 102,409-byte body (control) | 413 | absent | yes |
| `PUT /notes/1/share`, body `{` | 400 | absent | yes (as today; not a share route) |
| `OPTIONS /notes/1/share` | 200, `Allow: POST,DELETE` | absent | no |
| `GET /share/T` | 200 with the note | present | no |
| `GET /share/T`, `If-None-Match: <its ETag>` | **304** | present | no |
| `GET /share/%41…` (first letter percent-encoded) | 200 with the note | present | no |
| `GET /share/T/` | 200 with the note | present | no |
| `POST /notes/1/share` | 201, `Cache-Control: no-store` only | `no-store` only | no |
| `DELETE /notes/1` with `X-Workspace-Key:    k  ` | the app saw `"k"` | n/a | no |

On stderr: two `SyntaxError` stacks and one `PayloadTooLargeError` stack, all from the old-route controls and the `PUT /notes/1/share` case.

**Not run:** product code (none exists); the spawned server; injected stores.

## Assumed

- **R-71.1 sends a body with `GET`.** `fetch` refuses a body on GET, so the test needs `node:http` or `node:net`, as x12 used.
- **R-35.4 needs a token with a letter**, as R-35.2 does. A controlled source can guarantee one.
- **The R-14 criteria use `makeApp` options**, per the §6 preamble. R-14.5's unusable key needs no spawned process: only the 401 shape is checked there. The startup line is R-68's.

## Not done

- No edit outside §2, §4, §5, §6, §13, §17 and TRACE. §7.3 (fix-list item 7's second half) is left to its owner.
- No entry changed.
- No product code, no `gh`, push or fetch.
