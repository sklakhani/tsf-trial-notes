# S9 delta check — Astra

Compared the specified records diffs and §3 at `118c166` with the Opus fix list and note, FINDINGS items, D-11/D-26, §6 and §15. Results below are **reasoned** from the documents. Opus's x12 is attributed to its note; I did not run it.

## Opus fix list

| Item | Verdict | Evidence |
|---|---|---|
| 1 D-23 and R-71 | **PASS** | §6.3 has all three cases; §13.2 skips parser under the case-insensitive slash prefix. |
| 2 R-14 | **PASS** | Wrong, repeated and unusable keys have separate exact 401 criteria. |
| 3 D-4 | **PASS** | §2 and §5.3 name the operator-published public address. |
| 4 D-24 | **PASS** | R-70.1/.2 and §13.2 require no-store on 201 and 200; other two headers are not required there. |
| 5 D-25 | **PASS** | §13.4/13.5 use the ordered port range, retry on EADDRINUSE, fail on exhaustion or other exit, and serialize the file. |
| 6 injection interface | **PASS** | §13.2 names options and four store operations by meaning, referring exact interface to the ticket. |
| 7 pre-route delete failures | **PASS** | §5.2 states decode and JSON parser failures and limits the guard promise. §7 was assigned to Astra, and now also qualifies it. |
| 8 R-54/R-55 | **PASS** | Criteria name §3 changes 2–5 and 1, word for word, with matching TRACE rows. |
| 9 D-6 route decoding | **PASS** | R-35.4/.5 and §5.4/13.2 cover percent encoding and trailing slash. |
| 10 precedence and R-39.3 | **PASS** | §6 governs and R-39.3 supplies all three headers. |
| 11 second listener | **PASS** | §13.4 rejects it and gives the boundary/scope reason. |
| 12 wrong method and body | **PASS** | §13.2 distinguishes malformed and well-formed paths and parser behavior. |
| 13 glossary, R-11, R-21, edges, test filenames | **PASS** | Each item appears in §§5, 6, 13 and 17. |
| 14 TRACE and counts | **PASS** | R-70/R-71, added criteria and 71/20/39/12 counts appear. |

**Scope: PASS.** The supplied diff changes Opus's designated sections and TRACE; other edits within them are associated with the listed fixes and their cross-references. This is a read-only delta assessment, not proof of the future code.

## Section 3 findings items

| Item | Verdict | Evidence |
|---|---|---|
| 2 literal escapes | **PASS** | The copy-ready blocks contain ordinary quotes, not escape backslashes. |
| 10 document timing | **PASS** | The five changes are assigned to their associated tickets and first commit (D-11/D-26). |
| 11 factual document wording | **FAIL** | F1 and F2 below: two statements still overstate the route behavior. Other requested parsing and boundary qualifications are present. |
| 12 drift baseline | **PASS** | B11/B12/B14/B16/B18 are distinguished from retained B rows. |
| 24 token recurrence | **PASS** | The sharing text explains forgetting and negligible recurrence. |
| 31 Express range | **PASS** | Declared `^4.19.2` and locked 4.22.3 are separately named. |
| D-11, D-26, R-54, R-55 | **PASS with F1/F2** | README wording and per-ticket document timing match; R-54/R-55 pin the five copy-ready changes. |

## Defects

**MUST FIX F1 — §3 change 5 versus R-70 and D-24.** “the answer to `POST /notes/:id/share` carries `Cache-Control: no-store`” includes 404 responses, but R-70.1/.2 and D-24 require it on the 201 and 200 token-bearing responses only. **Exact fix:** replace that clause with “the 201 and 200 answers to `POST /notes/:id/share` carry `Cache-Control: no-store`.”

**SHOULD FIX F2 — §3 change 2 versus §5.2 and R-5.** “A request carrying the header more than once returns 401” includes malformed JSON, oversized body or undecodable-id requests that fail before reaching the guard. **Exact fix:** say “A delete request that reaches the route carrying the header more than once returns 401.”

**MUST FIX F3 — §15.2 and §15.5 versus added criteria.** The mapping rows are labelled R-70 and R-71, not R-70.1/.2 and R-71.1/.2/.3, and lack R-11.2 and R-35.4/.5. §15.5 requires recorded test names containing every test-mapped criterion ID, and §15 promises each criterion an evidence entry. **Exact fix:** label the R-70 row `R-70.1, R-70.2`; label R-71's row `R-71.1, R-71.2, R-71.3` and specify `GET /share/x/y` with JSON `{` using `node:http` or `node:net` (fetch disallows GET body), `PUT /share/T` with JSON over 102,400 bytes, their exact 404/header/no-stack or no-413 assertions and the malformed POST `/notes` control. Add R-11.2 (wrong key, absent note → 401) and R-35.4/.5 (percent-encoded live token and trailing slash → 200) with in-process evidence. The existing R-14.1–.5 mapping matches the five final criteria; R-70's behaviors match but need individual IDs.

**NOTE — §13.6 experiment description.** It says “Two were run in S7 … and a third, x12 … Both used”; change “Both” to “All three” and identify x12's record in the S9 note, since the sentence immediately follows three experiments. This is editorial; I did not rerun them.

## Checked and not checked

**Ran:** read-only specified Git diffs and snapshots, and read the named list, note and decisions. **Reasoned:** each verdict, document comparison and proposed fix. **Not run:** product, acceptance suite, x12, CI or deployment; no records file, product code or another checker's key was changed or opened.
