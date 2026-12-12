# r3-delta check

Draft: 9bc5791459bd0e84c098c2273b4498ddc88ac0bd, compared with parent 16a2af73877baf8af9932d6e8a210039f680883e and my pre-draft key 586da6b. Draft line numbers below refer to that commit. All judgments are **reasoned from reading**, not test results.

## Key items

1. **PASS** — revision, four changes, IN-9, removal of LATER-1 as active Later, B05 baseline and A-3 review reflected (SPEC:3–9, 19–27, 67–68, 117–118, 138). Remaining freeze is explicit. A-5 review-status edits are separate from A-3; see NOTE below.
2. **PASS** — flows describe body/query 400 and D-28 classification, preserve text-first and `?tags[x]=1` (SPEC:195–213).
3. **FAIL** — R-56 is Should with exact body and the required classes and controls (SPEC:513–530), and R-48/49 withdrawn. R-38 still makes an unqualified contrary claim; see MUST FIX 1.
4. **PASS, with ruling change** — data/security preserve remaining leaks and describe the new response. My key expected consumed IDs from the old expression. D-29 chooses the opposite for the failed request, and the draft implements it as a specified change (SPEC:521–522); see NOTE 1. This is not a reason to demand the key's older expectation.
5. **PASS** — local tag catches, D-21's router split, and historical x9 result are distinguished (SPEC:760–761, 775, 796, 881). No app-wide handler is specified.
6. **PASS** — risks and acceptance replace frozen tags 500 with 400; every R-56 criterion appears in the evidence map, with old-route controls retained (SPEC:931–933, 949, 1000, 1008–1013). No test has been run by this checker.
7. **FAIL** — TRACE records R-56's Should priority and all 13 criteria and leaves evidence empty (TRACE:1, 46, 56–58), but repeats the unqualified R-38 assertion; see MUST FIX 1.
8. **PASS** — A-3 and D-28/D-29 sources are cited, D-21 retained, user-document wording unchanged by this fix (SPEC:5–9, 67, 513, 796). D-15 and D-27 proposed wording assessed below.

## Findings

**MUST FIX 1 — contradictory old-route error requirement.** SPEC:454 says “the old routes keep their error behaviour”, and TRACE:46 says “old routes unchanged”. R-56:513–520 explicitly changes old POST/GET error responses. The scope of the share handler is separate from the behavior of the whole application. **Fix:** in both locations say old routes retain their error behaviour *except the malformed-tags cases specified by R-56*, while the share router's error handler does not catch old-route errors. Keep R-38.4's decode control.

**MUST FIX 2 — proposed D-27 gives Must requirements the wrong priority.** The proposed wording says “R-40 to R-53 stay Should”, but SPEC:480 and 501 label R-40 and R-46 **Must**; SPEC:489 labels R-43 **Must**. **Fix:** say “R-40 to R-53 retain their existing Must/Should priorities, except R-48 and R-49, withdrawn and replaced by R-56 (Should)” and retain the remainder of the proposal. The proposed D-15 wording is otherwise consistent with SPEC:839, 1000, 1013 and the exact-body assertion at 1009; it can be recorded as proposed.

**NOTE 1 — D-29 changes an observable side effect.** The old code `src/server.js:14` evaluates `nextId++` before tags conversion; D-29 acknowledges a failed request consumes an id, then chooses “uses up no id”. SPEC:521–522 follows that ruling. This differs from my pre-D-29 key and means the next successful POST receives a different ID; it is not literally true that “Every other old route and behaviour stays as r2 has it” (SPEC:9). **Fix:** qualify that sentence to explicitly include D-29's changed next-ID side effect. D-29 is marked “Reviewed: not yet”; this check does not treat it as a user answer or claim user approval.

**NOTE 2 — changes beyond A-3 wording.** The diff changes A-5 status from “not yet reviewed” to “reviewed ... kept, option 1” (for example SPEC:40, 1099). This is a separate factual status update, not an A-3 behavior change. The diff also changes ID consumption under D-29, as noted above. Therefore I cannot confirm that literally nothing outside the A-3 change moved. The reviewed diff reports only SPEC.md and TRACE.md changed; no other route requirement change was identified by this reading. **Fix:** label the A-5 status correction and D-29 side effect in the revision summary, rather than saying r3 applies the A-3 answer “and nothing else” (SPEC:5).

**NOTE 3 — extra useful case.** R-56.6 checks a single unstringifiable element (SPEC:519). A mixed array with a valid element before the failing one would also check that no partial note is stored; it is not needed to establish that the written requirement exists. **Fix:** optionally add this as an additional acceptance case.

Checked: ran the local git diff/name listing and read the draft's relevant sections, TRACE, and D-29, compared with the committed key and the earlier named sources including A-3, D-28 and src/server.js. Proposed D-15 and D-27 wording was reviewed as text, not as recorded decisions. Not checked: runtime, tests, user approval of D-29, external facts, or any later draft; no product code was executed or changed.
