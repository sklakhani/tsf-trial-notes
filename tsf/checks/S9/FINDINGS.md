# S9 findings: the panel, the flow walk and the whole-spec checks

Reviewed revision: SPEC.md at records `b66c62d` (draft, not frozen). Reports, each saved word for word beside this file:
- Flow walk (claude opus, `77dcb413`): `flowwalk/report.md`, 1 Blocker, 6 Major, 10 Nit.
- Panel, Fresh reader (codex gpt-6.1-terra, `f3954cac`): `panel/fresh/report.md`. Its first version was partial and is kept as `report-first-partial.md`. The seat was asked once to read the whole document, and did.
- Panel, Skeptic (claude opus, `7c8ca829`): `panel/skeptic/report.md`, 1 Blocker, 11 Major, 9 Nit.
- Panel, Builder (codex gpt-6.1-terra, `f2b9c910`): `panel/builder/report.md`, 1 Blocker, 4 Major, 1 Nit, and a four-ticket estimate.
- Whole-spec checks against keys: Opus `opus/whole.md` (1 MUST FIX, 2 SHOULD FIX); Astra `astra/whole.md` (2 MUST FIX, 2 SHOULD FIX).

Classes: **PROPOSE FIX** (it is right; the change is given), **CONTEST** (wrong or already answered, with the place), **ESCALATE** (the user's call, or a decision panel), **DECLINE** (a Nit not worth a change). Severities are never lowered.

## Items, most severe first

| # | Item | Severity | Raised by | Class | Change, and who makes it |
|---|---|---|---|---|---|
| 1 | Requests under `/share/` that match no share route but carry a malformed or oversized JSON body reach `express.json()`: 400 or 413 with a stack, against D-14 | Blocker | flow F-1; builder M4 (related) | PROPOSE FIX | **D-23**: the JSON parser does not run for paths under `/share/`. Requirement R-71 and criteria (Opus); section 13.2 (Opus); section 15 rows (Astra) |
| 2 | Section 3's copy-ready document wordings carry literal backslashes inside code spans | Blocker (builder) / MUST FIX | builder B1; opus M-1; astra MUST 1 | PROPOSE FIX | Section 3: the two `docs/product.md` additions move to fenced blocks with plain quotes (supervisor) |
| 3 | A-5 (urgent), A-2 and A-3 are unreviewed; the gate would rest on them | Blocker (skeptic, fresh) | skeptic B-1; fresh Q1; builder Q | ESCALATE | Already entries A-5, A-2 and A-3, `Whose call: user`. The review run asks A-5 first. W5 counts them. No document change |
| 4 | Section 7, 8 and 14 state the 102,400-byte limit for every route; the share routes bypass the parser (x10) | MUST FIX | astra MUST 2 | PROPOSE FIX | Name the routes the limit applies to (Astra) |
| 5 | The 401 body and challenge are asserted only for a missing header and an unset key | Major | flow F-7 | PROPOSE FIX | R-14 states that every 401 from `DELETE /notes/:id` carries both, with criteria for a wrong key, a repeated header and an unusable key (Opus); section 11's sentence fixed (Astra) |
| 6 | `{url}` cannot be completed under A-5: the address the caller used is not the public one | Major | skeptic M-1; flow F-5 | PROPOSE FIX | D-4 reworded: the caller prefixes the public address, which the operator publishes to workspace callers (section 16 step). Sections 2, 5.3 and 16 aligned (Opus, Astra). D-4 option B stays available to the user |
| 7 | `POST /notes/:id/share` returns the token without `no-store` | Major | skeptic M-8; flow F-3 | PROPOSE FIX | **D-24**: that response carries `Cache-Control: no-store`. Requirement R-70 (Opus); the docs wording now says "responses on `/share/`" and names the POST header (supervisor) |
| 8 | Fixed startup ports fail under bare `npm test` or CI, where there is no namespace | Major | skeptic M-3; builder M2 | PROPOSE FIX | **D-25**: try the assigned range 4301–4309 in order, moving on at `EADDRINUSE`; fail only if all are taken. Section 13.5 (Opus); sections 15 and 16 (Astra) |
| 9 | The link-store and random-source interface is not named | Major | skeptic M-4; builder M3 | PROPOSE FIX | Section 13.2 names the three option keys and the link store's four operations, without signatures beyond their meaning (Opus). The Ticket fixes the exact interface ("Interfaces fixed here") |
| 10 | The first ticket's document changes would describe unbuilt behaviour | Major | builder M5 | PROPOSE FIX | **D-26**: each document change lands with the ticket that builds what it describes. Section 3 (supervisor); D-11 points to section 3 |
| 11 | Docs wording states A-5's boundary as fact; omits the tag-parsing edge; says malformed links answer JSON 404 (bare and extra paths answer HTML 404); "every delete returns 401" overclaims (parser and decode failures come first); "printable ASCII" | Major | skeptic M-6, M-7; flow F-2, F-4; opus N-2 | PROPOSE FIX | Section 3's wordings rewritten (supervisor); sections 5.2 and 7.3 state the pre-route failures (Opus, Astra) |
| 12 | Section 3's row "B01–B18 kept" is too broad: B11, B12, B14, B16 and B18 change by design | SHOULD FIX | opus S-1 | PROPOSE FIX | Section 3 (supervisor) |
| 13 | R-54.1 does not pin section 3's exact docs wording | SHOULD FIX | opus S-2; flow F-16 | PROPOSE FIX | R-54.1 becomes a diff showing only section 3's changes (Opus); section 15's R-54 row and done item (Astra) |
| 14 | D-7's reason ("nothing a caller cannot get from `GET /notes`") is false for a link reader behind A-5's boundary | Major | skeptic M-5 | PROPOSE FIX (the reason); outcome kept | D-7's reason corrected: the id reveals only the note's place in the sequence since the last restart, and the document says "returns the note". A `{text, tags}` reply is added as an option for the user (supervisor) |
| 15 | A percent-encoded spelling of a live token: 200 or 404? | Major | flow F-6; skeptic nit | PROPOSE FIX | D-6 refined: the lookup uses the decoded route parameter, compared exactly. So a percent-encoded spelling of the same characters, or a trailing slash, opens the link. R-35 gets a criterion (Opus) |
| 16 | Section 6 and 15.2 restate rules, and disagree (R-39.3 headers) | Major | skeptic M-10 | PROPOSE FIX | Section 6 says it governs where section 15 differs; R-39.3 states the headers (Opus); 15.2 aligned (Astra) |
| 17 | The freeze is pinned by 14 tests, so later fixes look like regressions | Major | skeptic M-2 | CONTEST | D-15 already names such tests as known weaknesses kept under A-3, asserted by status only. A later fix changes them by a ruling (RULES rule 14). Enforcing by diff alone would not show that the AND change left parsing alone (A-3: the Builder "must keep the same parsing") |
| 18 | Advisory re-check: can the cycle be done without it? | Major | skeptic M-9 | PROPOSE FIX | Section 15.5: if it is not made, it is listed as unverified and done stands (Astra) |
| 19 | A separate listener for the public route was not considered | Major | skeptic M-11 | PROPOSE FIX | Section 13.4 adds it as a rejected alternative: a second listener is a new deployment surface beyond the freeze; A-5 option 1 already gives the operator a path-level boundary (Opus) |
| 20 | Wrong-method requests with bodies on share-shaped paths | Major | builder M4 | PROPOSE FIX | Settled by D-23 (no parsing under `/share/`) and D-22. Section 13 states it for `/notes/:id/share` too: the router bypasses the parser for its own patterns, and a wrong method on a well-formed path falls through to the old app (x10) (Opus) |
| 21 | Boundary forwarding of HEAD and OPTIONS; data to save before rollout; one process; licence and legal duties; who counts as a workspace caller | Major (fresh) | fresh; flow F-17 | PROPOSE FIX | Section 16's user steps: forward only `GET` and `HEAD` on `/share/`; save `GET /notes` before deploying; run one process; the licence and duties are the user's (Astra). Who counts as a caller is A-2 and A-5, already the user's |
| 22 | Section 8.2 "does not deliberately write it to a log" | NOTE | opus N-4 | PROPOSE FIX | "writes it to no output" (Astra) |
| 23 | R-36.5 misclassified as review-only in section 11 | SHOULD FIX | astra S | PROPOSE FIX | Astra |
| 24 | Section 3 sharing text omits D-5's negligible recurrence | SHOULD FIX | astra S | PROPOSE FIX | Supervisor |
| 25 | Glossary lacks "link store", "assigned port", "X-n" | NOTE | opus N-5 | PROPOSE FIX | Opus |
| 26 | R-11.1 lacks a wrong key on a missing note | Nit | flow F-11 | PROPOSE FIX | Opus |
| 27 | R-21.1 sends a key D-3 does not need | Nit | skeptic | PROPOSE FIX | Opus |
| 28 | OPTIONS `/notes/:id/share`; conditional GET 304; padded header matches | Nit | flow F-8, F-9, F-14 | PROPOSE FIX | Stated as edges in section 5 or 13 (Opus) |
| 29 | New test files named `*.test.js` | NOTE | opus N-3 | PROPOSE FIX | Section 13.5 (Opus) |
| 30 | Other Nits: R-30.1's body; `?tags=&tags=`; B03/B04 in 5.3; criteria omitting `WORKSPACE_KEY`; Should redefined; R-68/R-69 order; R-53 and the helper; README Run section; licence and legal sections in scope; a live token retrievable by repeating POST | Nit | flow F-10, F-12, F-13, F-15; skeptic nits | DECLINE | Not worth a change. The last one is already the D-3 risk in section 14 |
| 31 | Section 1 Baseline: declared range vs locked version | Nit | builder N | PROPOSE FIX | Section 3 says "declared `^4.19.2`, locked 4.22.3" (supervisor) |

## Every raw finding, mapped

The table above covers every finding of each report. Mapping by report:

- **flow walk**: F-1 → 1; F-2 → 11; F-3 → 7; F-4 → 11; F-5 → 6; F-6 → 15; F-7 → 5; F-8, F-9, F-14 → 28; F-10, F-12, F-13, F-15 → 30; F-11 → 26; F-16 → 13; F-17 → 21.
- **skeptic**: B-1 → 3; M-1 → 6; M-2 → 17; M-3 → 8; M-4 → 9; M-5 → 14; M-6, M-7 → 11; M-8 → 7; M-9 → 18; M-10 → 16; M-11 → 19. Nits: R-21.1 → 27; "printable ASCII" → 11; encoded token → 15; the rest → 30. PRODUCT questions: A-5, A-2, A-3 → 3; full URL or path → 6; reader's payload → 14; tags trailing comma and spaces → 11 (documented) and D-9; pinning weaknesses → 17; D-1 A or B → D-1 (panel, settled); restart on rotation → D-2 (stated); expiry and several links → LATER-7 and LATER-8; boundary stated as fact → 11; retrieving another's token → 30 (D-3 risk); who the users are → 3. TECHNICAL questions: ports → 8; bound-port line → 8 (D-25 keeps the frozen listen line); injection → 9; unusable-key report → D-1 and D-16 (stated); no-store on share POST and DELETE → 7 (DELETE answers 204 with no body, so it needs none); section 6 vs 15 → 16; withServer → 30; advisory → 18; encoded and trailing slash → 15; HEAD and OPTIONS at the proxy → 21.
- **fresh reader**: access-boundary and roles Blocker and Majors → 3 and 21; HEAD/OPTIONS forwarding → 21; restart loss before rollout → 21; host and verification → 21 (section 16 steps); demonstration inputs → section 15.3 already names them for B5 (CONTEST: they are made at the build, not before); licence and legal → 21.
- **builder**: B1 → 2; M2 → 8; M3 → 9; M4 → 20; M5 → 10; N → 31.
- **opus whole**: M-1 → 2; S-1 → 12; S-2 → 13; N-1 → 10 (D-11); N-2 → 11; N-3 → 29; N-4 → 22; N-5 → 25.
- **astra whole**: MUST 1 → 2; MUST 2 → 4; SHOULD (R-36.5) → 23; SHOULD (D-5 recurrence) → 24.

**PRODUCT questions (W9):** each is answered by a place now cited, or is an entry (A-2, A-3, A-5, D-4 option B, D-7's `{text, tags}`), or is Later (LATER-7, LATER-8).

**Read again:** a Blocker was found (item 1, and the document Blocker item 2). After the fixes pass their delta checks, a new panel reads the changed document once (section 8). What still stands after that becomes an entry.
