# S4 comparison — FAIL

Compared the committed key 5ec97722721379728d6ffb090cd213315b42a4be to the records draft identified as e60208863000f080519a1f786f74e63f24bc742f, including TRACE, draft note, updated decisions/assumptions and research. All findings below are reasoned from reading, not execution. I did not run product/tests, inspect Astra's key, fetch research sources or independently verify the records worktree commit identity. Later sections are explicitly left to S5–S8 and are not judged missing here.

## Key item results

- **PASS — roles and boundaries:** SPEC §2, §4 OUT-4 and §5 identify the three roles, open routes, assumed external boundary and its risk. A-5 remains an unreviewed user call.
- **PASS — scope:** §4 distinguishes in, out, Later and the freeze, including B05/B13/B14; D-11 is now corrected. Later items are proposals.
- **FAIL — preserved startup/state:** §5.2 and R-21 describe restart, but the key's specific ID reuse, original storage behavior and other create edges are not acceptance cases (F4, F6).
- **FAIL — create:** R-23 examples omit important preserved behaviors and failures; §5.3 overstates 500 for every non-array tags value (F4).
- **PASS — list:** R-24 specifies unauthenticated newest-first output; empty list is implied by the general statement, though an explicit case would help.
- **FAIL — filter:** R-8 and R-9 cover AND and several edges, but conflict on empty query and omit explicit trimming, empty-tag positive and duplicate cases (F3).
- **FAIL — delete:** R-1–R-7 cover the main status outcomes and warning, but the D-2 comparison mechanism is absent, and duplicate headers have an unresolved collision (F1, F2).
- **FAIL — share creation:** R-10/R-15 cover normal first/repeat/recreate results; no criterion establishes the explicitly chosen unkeyed operation, and retired-token and cross-note collision guarantees are under-specified (F5, F6).
- **FAIL — share reading:** R-12/R-13/R-18 specify normal and unknown cases; R-20 does not specify D-14's handling of arbitrary internal errors (F7).
- **FAIL — revoke:** R-14/R-16 cover normal and missing link outcomes, but no criterion checks revocation without key or isolation of another note's live link (F5, F6).
- **FAIL — drafting/trace:** all R-1–R-35 have one numbered TRACE row and corresponding listed criteria, but atomicity, criterion completeness, observable outcomes and source alignment have defects (F1–F9). This is a read and manual comparison, not an automated trace audit.
- **PASS — glossary:** §17 defines note, tag, match, roles, link, token, revoke, boundary and entry abbreviations; no invented screen. The missing rest-of-spec sections remain later work.
- **PASS — earlier D-11 contradiction:** key flagged the former wording; updated D-11 and R-26.2 now correctly limit key use to deleting notes. Not a present defect.

## Defects and fixes

### MUST FIX

**F1 — D-2 comparison absent.** SPEC §6 R-1–R-7 (lines 164–194) describe examples and lookup ordering, but no requirement says the header value must equal the key byte-for-byte or be checked with SHA-256 digests and `crypto.timingSafeEqual`. D-2 chosen says “both the header value and the key are hashed with SHA-256, and the two digests are compared with `crypto.timingSafeEqual`.” A naive `===` implementation can satisfy the examples. Add a dedicated requirement stating exact case-sensitive match and the chosen comparison, with a code-review criterion for hashing both values and timing-safe digest comparison, plus unequal-length and same-length mismatches. Add its TRACE row.

**F2 — duplicate headers collide with a legitimate key.** SPEC R-3.3 says “the header `X-Workspace-Key: k` is sent twice ... 401”; §5.2 says “the header sent twice: 401” generally. Updated D-2 states both exact matching and “A request carrying the header twice does not match: Node joins repeated values into one, `k, k`.” RESEARCH “Where the obvious approach fails” explicitly notes “a key containing that joined value is a separate edge.” If the configured key is `k, k`, joining duplicates of `k` matches it. Resolve D-2 with the decision owner: require rejecting duplicate header occurrences before comparing, or explicitly narrow the promise; align requirement, flow and tests, including configured key `k, k` with two `k` headers and single exact header. Do not claim ordinary joining proves rejection in all cases.

**F3 — empty filter contradicts itself.** R-8 title says “`?tags=` returns only notes carrying every listed tag,” while R-9.1 and D-9 say empty `?tags=` is unfiltered. Rewrite R-8 as applying when the existing parser yields a truthy tags value; explicitly specify absent and empty unfiltered, comma splitting, lowercasing, no trimming and retained empty pieces. Add cases `a,` with both `a` and empty tag (positive), spaces, repeated tags, no-match and supersets, and ensure ordering. Update trace if split.

**F4 — frozen create behavior inadequately specified and flow overclaims.** SPEC §5.3 step 1 says “`tags` that is not an array: `500` with a stack page”; `src/server.js:11-14` validates text first, so invalid text plus non-array tags returns 400, not 500. A-3 and D-15 also limit what is pinned. Qualify this failure to valid text and concrete triggering values/environment, and state validation ordering. R-23.1–.2 omit absent/null/non-string text, omitted tags default `[]`, original text preservation and array element stringification. Add observable examples for each, and do not introduce a new length threshold. §5.3's “A body over 100kb: 413” should specify JSON parser's 102,400-byte limit and applicable content type rather than all bodies (RESEARCH O-B10).

**F5 — share management authorization is only implicit in criteria.** D-3 says “Anyone who can reach the server may create and revoke a share link”; SPEC §2 and OUT-2 state it, but R-10.1 and R-14.1 do not specify absence of a key. Add explicit given a set key, when create/revoke is called with no key, then 201/204 and expected link state; also test with key unset. Cite D-3 in the relevant requirements/TRACE. This makes the accepted security boundary observable.

**F6 — token lifetime and isolation underspecified.** D-5 says “A revoked token never works again”; A-4 says a token “can never reach a different note” despite ID reuse. R-15.2 only checks one immediate reissue, R-21.1 only checks a fresh instance with no replacement note, and R-11.1 samples 100 outputs. Add criteria for revoke/reissue and collision handling, including forced repeated random output against active and retired tokens (or equivalent deterministic verification), deletion and re-creation, and restart followed by a new note with reused ID. State clearly how the absolute non-reuse guarantee across restart is achieved or obtain a ruling narrowing it: retired in-memory state is lost at restart, so random generation alone cannot mathematically guarantee no recurrence. Also test revoking/deleting one note leaves another's link live. Link criteria to D-5, D-6, D-8 and A-4.

**F7 — D-14's arbitrary errors omitted.** D-14 chosen: “Any error raised on them answers 404 ... with no stack,” covering all three share routes, with D-13 headers on `/share/`. R-20.1–.3 (SPEC lines 248–251) only exercise malformed encoded paths, and title “never show an error page” allows e.g. a 500 JSON response on an internal throw. Add a requirement and fault-injected acceptance cases for errors inside each of the three handlers: 404 exact JSON, no stack, share GET headers; retain malformed path cases. Match the flows and TRACE.

### SHOULD FIX

**F8 — criteria and priorities do not cover stated requirements.** SPEC R-28 claims “Creating and listing notes need the key” but only checks GET without a key; A-5 option 2 and D-3 include link management too. R-31 claims “store and the list are bounded” but only tests full-store rejection without a specified bound/status; R-35 checks only `starts with P`, not an absolute valid URL. Split distinct behaviors, mark unresolved Later choices as needing decisions rather than pretending they are observable acceptance criteria, and add cases for each chosen behavior when settled. R-1.2, R-4, R-16, R-23/R-25 and R-26 similarly bundle separate behaviors; split as needed for the requested one behavior per requirement, and update TRACE.

**F9 — incomplete/ambiguous GWT and overbroad claims.** SPEC R-3.2–.4 do not explicitly establish note 1, R-5.2/R-7.1/R-20.2/R-25.2–.3 and R-27–.32 omit an explicit when, and R-18.2–.3 depend on a prior criterion without saying `T` is a live token containing a letter. State independent givens, triggers and observable results. R-19 title promises “caches, browsers and crawlers to keep nothing”, whereas D-13 only requires directives and expressly says copies can persist; replace with “send cache, referrer and indexing directives.” R-22.1 tests only two paths and does not establish no extra routes; add route-inventory review plus representative disallowed methods. R-5.1's “besides `notely on :<port>`” is ambiguous about its stream; say the warning is stderr and existing listen message is stdout.

### NOTE

**N1 — evidence and priority:** RESEARCH O-B5 records Node joining duplicate headers in one run, not a universal proof about proxy/TLS/HTTP2 behavior. D-2 itself chose the mechanism, not merely an implementation suggestion. Several selected decision edges are labelled Should (R-5, R-7, R-15–R-22) despite draft §6 defining Should as settled edges; a reader could treat Should as optional and ship a result contrary to decisions. Clarify that selected Should requirements remain required for this cycle, or change their priority to Must.

**N2 — distinction between sample and invariant:** R-11.1's 100 distinct tokens can be observed, but cannot establish unguessability or universal uniqueness. R-11.2 correctly calls for code review of the random source; preserve it and the invariant checks in F6.

No changes to product, draft, entries or trace were made. The exact conditions of arbitrary errors, cryptographic collision treatment and real deployment boundary were not run or independently verified.
