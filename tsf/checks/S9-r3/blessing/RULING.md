# S9 (r3) blessing: the supervisor's ruling

Blessing of frozen r3 (`2b01be7`): 72/100; would not build "as a product-ready specification as it stands"; 5 tickets expected.

| Item | Severity | Class | Ruling |
|---|---|---|---|
| Privacy rests on an operator boundary and HTTPS that are not part of the delivered system | Blocker | CONTEST | A-5, reviewed by the user in run 4, kept as option 1, in the user's words quoted in SPEC §16 step 1: "The server is, and will be, behind a boundary I control; only GET /share/<token> is exposed to the public, over HTTPS. Keep the API as it is." The reader itself says "the spec states the user chose this deployment split". It is a USER STEP (§16), carried into the verdict as a risk, not a specification defect |
| Restart and key rotation lose every note and link; no backup or restore | Major | CONTEST | README.md:11 "No database: in-memory store, resets on restart"; A-4; OUT-3. Persistence is a new cycle's scope. Carried into the verdict as a risk |
| Old routes keep stack pages (malformed JSON, undecodable path) | Major | CONTEST | A-3, the user's words: "every other old route and behaviour stays as the code has it" (A-3 Reviewed). LATER items record the rest |
| The 1000-parameter cut can broaden a filter | Major | CONTEST | Frozen (A-3); refusing it is LATER-6 (R-64) |
| The freeze leaves unusual old inputs defined by today's code | Major | CONTEST | The user's own instruction (A1:12, A-3); the specification says so (§5.3, §13.2) |
| Share-handler faults answer the same 404 as a missing link | Major | CONTEST | D-14, kept by the user in REVIEW 2 of run 5 |
| `makeApp` injection interface left to a ticket | Nit | CONTEST | As F6 in `../FINDINGS.md`: technical, settled in the tech plan (B2) |
| §7.2's HEAD sentence is stale next to §16 step 2 | Nit | PROPOSE FIX | In r4: point §7.2 to §16 step 2 |

Raised beside the blessing by both workers' confidence answers (Opus 78, Astra 82): the user's docs line for F2, "a `tags` value that cannot be read as text answers 400", does not match R-56: `"y"`, `5` and `true` can be read as text yet answer 400, and `[{"a":1}]` is accepted. The line is the user's own words, so its wording is ESCALATED to the user.
