# S9 assembled whole — Astra

Compared records `b66c62d` SPEC and TRACE with my S4 key and S7 proposal, and §3 with D-11 and R-54/R-55. Findings are **reasoned from the documents**; proposal and key predictions superseded by later decisions are not defects.

## PASS/FAIL by key

| Key | Result | Qualification |
|---|---|---|
| S4 form, trace, roles, scope, Later and glossary | **PASS** | No missing role or scope item found. TRACE was read; this is not a rerun of every individual test. |
| S4 behaviour 1–4: create/list, input, ordering, in-memory state | **FAIL** | Baseline body-limit descriptions overstate its coverage; F2 below. |
| S4 behaviour 5–8: deletion, failures, configuration and existing test | **PASS** | Later D-1/D-16 settle key-format specifics; D-2 distinguishes key possession from identity. |
| S4 behaviour 9–10: AND and parser edges | **PASS** | Preserved parser limitations are identified; extra duplicate-stored-tag case is in §15. |
| S4 behaviour 11–14: share lifecycle, exact token, responses and revocation | **FAIL** | Copy-ready §3 text obscures exact wire values; F1. D-5's later nonzero recurrence supersedes my earlier unconditional invalidation prediction. |
| S4 ambiguity and consistency hazards | **FAIL** | F2–F3; operator boundary and recurrence are otherwise explicitly qualified in substantive sections. |
| S7 stack, instance boundaries and construction | **PASS** | The panel chose explicit factory options over my environment fallback; §13 records that decision. |
| S7 key guard, tag filter, share state and error isolation | **PASS** | Later D-21/D-22 settle router and malformed wrong-method behaviour, superseding my proposed classifier. |
| S7 test approach and hard-to-change decisions | **FAIL** | §11 and §15 disagree about R-36.5 testing (F3). No new dependency is proposed. |
| §3 baseline tables and document changes against D-11/R-54/R-55 | **FAIL** | F1; README replacement matches D-11/R-55 as written. |

## Defects

**MUST FIX F1 — §3, copy-ready `docs/product.md` additions.** The two table cells contain literal backslashes inside inline code: `realm=\"notely\"`, `{\"error\": \"unauthorized\"}` and `{\"error\": \"not found\"}`. §3 says the builder copies its wording exactly, so the resulting documentation would show backslashes in the header and JSON and contradict D-12, R-14 and R-25. **Exact fix:** remove the backslashes in those inline-code spans, yielding `WWW-Authenticate: Workspace-Key realm="notely"`, `{"error": "unauthorized"}` and `{"error": "not found"}` with ordinary double quote characters and no backslashes. Leave the README wording as specified.

**MUST FIX F2 — §§7 limits, 8 data inventory and 14 limits versus §§13.2/13.6 and 15.2 X-4.** The statements “a JSON body over 102,400 bytes is refused with 413” read as applying to every route. The share router precedes the JSON parser; x10 and X-4 specifically say an oversized POST to `/notes/1/share` receives its normal share answer, not 413. **Exact fix:** scope each of the three broad statements to the existing JSON-parsed note-creation route `POST /notes`; explicitly cross-reference §13.2 and X-4 for the new share routes. The `text` field row in §8 should associate the limit with note creation, not the string field in isolation.

**SHOULD FIX F3 — §11 reliability versus §§13.5 and 15.2.** §11 lists R-36.5 among criteria “checked by review, not presented as tests”, while §§13.5 and 15.2 require both review and tests of bare and slash-prefixed paths. **Exact fix:** remove R-36.5 from the review-only list in §11 and state separately that its review and path tests are both required.

**SHOULD FIX F4 — §3 F3 document text versus D-5 and §§7–8.** The exact copy-ready wording says links “end on restart” and an “unknown, revoked or malformed link returns 404” without the explicitly decided exception: a forgotten value can be drawn again with negligible, nonzero probability. A previously revoked URL can then work again; after restart it can recur for a different note. **Exact fix:** append to the F3 text: “Only live tokens are retained. A forgotten token value could be drawn again after revocation or restart; this is negligible, not impossible.” This preserves D-5 without suggesting a revoked-token blacklist.

## Checked and not checked

**Ran:** read-only `git show` of the named SPEC, TRACE and D-11, and read my S4 key and S7 proposal. **Reasoned:** comparisons and all findings above. **Not run:** product, tests, baseline or demonstration; no document wording was applied to the product. No other checker's key was opened and no records file was changed.
