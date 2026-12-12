# S9 (r3) flow walk

Agent `340b9c5f-1dbf-4030-bee0-ab0b4671f490`, claude `opus` high, candidate `caafd33`. Saved word for word.

---

FLOW WALK REPORT — notely spec r3, worktree /root/work/tsf-wt/w5-04-flowwalk at caafd33eab728ec5f4ba922b667f7efe00320006. Rules obeyed: tsf/RULES.md at 141bb60 (the version git log shows for that file).

WHAT I DID
- I read all of tsf/RULES.md, then all of tsf/spec/SPEC.md (1135 lines), tsf/spec/TRACE.md, docs/product.md, README.md and src/server.js.
- I walked every step of §5.2 (operator), §5.3 (workspace caller) and §5.4 (link reader), including the failure cases. I checked each step against §2, §3, §4, §6, §7, §8, §13, §15 and §16, and against today's code.
- I edited nothing, committed nothing, pushed nothing and ran no gh command.

RAN vs REASONED
- I ran these, all read-only:
  - `git rev-parse HEAD`, `git status --short`, `git log -1 -- tsf/RULES.md`
  - wc, grep and awk over the five files
  - one awk count, which confirmed TRACE's "Must 20, Should 38, Later 11, withdrawn 2" against the priority tags in SPEC §6.
- Rule breach: my first shell command (`git rev-parse HEAD` and `git log -1`) ran BEFORE I exported the §3 hooks/fsmonitor variables. Both commands are read-only and fire no hooks. Every later git command began with the export, using hooks dir /tmp/claude-0/-root-work-tsf-trial-notes/108ceee0-0686-4342-9f74-d1856878da0f/scratchpad/hooks.1GQo.
- Everything I say about product behaviour is reasoned, not run. It comes from src/server.js and from my memory of how Express 4, body-parser and qs behave; I did not look any of that up or check it. I ran no npm, node or server.

NOT READ (so not verified)
tsf/ASSUMPTIONS.md (the text of A-2, A-3 and A-5), tsf/DECISIONS.md (D-1 to D-29, including D-28 and D-29), tsf/spec/DRIFT.md, tsf/spec/RESEARCH.md, tsf/source/*, tsf/FACTORY.md, test/notes.test.js, everything under tsf/checks/, package.json and the lockfile. Where the spec cites these, I took the spec's own wording and did not check it against the source.

FINDINGS

MAJOR-1 — §13.2 line 777 says the opposite of §6 about old-route errors (an area r3 changed).
- The text: "the old routes keep today's error pages, except the malformed-tags cases, which answer 400 under R-56 (A-3 option 2): the parser's 400 and 413, and the 400 for a path that cannot be decoded (A-3; R-38.4; R-51; R-71.3)."
- The r3 clause was inserted in front of the colon. Read literally, the parser's 400 and 413 and the undecodable-path 400 are now "the malformed-tags cases" answering R-56's 400.
- That contradicts R-38.4 (line 460), R-51.1 (line 538) and R-71.3 (line 478), which keep those as today's stack-page answers.
- §6 only says it governs over §15 (line 265); nothing says which wins between §13 and §6. §13.2 is the builder's text.

MAJOR-2 — what "malformed" means is inconsistent within the spec, and against the user's quoted words.
- The user's words (line 5, line 515, TRACE R-56): "a malformed tags value in the body or in the query returns 400".
- The spec narrows "malformed" to "exactly the values that answer 500 today" (D-28 option A; IN-9 line 118; R-56 line 515; §13.2 line 766). It keeps:
  - `?tags[x]=1` → 200 [] (R-50, R-56.12);
  - `[{}]` and `[1, true]` stored as strings (R-44).
- Yet the same flow step, §5.3 step 3 line 214, calls the kept cases "Other malformed queries that do not answer 500 today", which by the spec's own vocabulary makes them malformed values in the query.
- So by the user's sentence they should answer 400, and by D-28 they answer 200.
- I could not read A-3's Reviewed entry or D-28, so I cannot tell whether the user accepted the narrowing. As written, the user's words and the spec's text disagree in exactly the r3 area.

NIT-1 — the "Changes in r3" note (lines 5–11) is not accurate.
(a) It lists §3, §4, §5, §8, §13, §14, §15 and TRACE as following, says "nothing else", and lists §10, §11 and §12 for A-5 status wording only. But r3 behaviour text also landed in:
- §1 (item 4, line 26; "three changes and one fix", line 21);
- §6 (R-38.4, R-56);
- §10 line 678 (R-56 among the routes);
- §11 (the Reliability and Security rows name R-56);
- §12 line 697 ("or the one fix");
- §17 (the "freeze" entry, line 1126).
(b) Line 9 says A-3's status wording was updated "wherever A-3 is named", and line 10 does the same for A-5, naming §7. But §7.2 line 605 still says "A-3 and A-5, the user's calls, not yet reviewed", and TRACE line 30 (R-22) still says "A-5 (unreviewed)". Both contradict §2 line 42, R-22 line 381 and §7.2 line 605's own first sentence.

NIT-2 — "every other tags value is answered as today" is both promised and not promised, and is literally wrong under AND.
- Promised in §3 row B05 (line 69), OUT-9 (line 132) and §13.2 line 766.
- Disclaimed in §5.3 step 3 line 214: "not promised a result".
- Also, `?tags[]=a&tags[]=b` (qs gives an array, which String turns into "a,b") is answered with ANY matching today but must use AND now (R-15, R-20). So "as today" can only mean "parsed as today". That is not what these lines say.

NIT-3 — `?tags[x]=1` "gives []" is stated without condition (§5.3 line 211; OUT-9 line 132).
- Reasoned from src/server.js:22: the value becomes the wanted tag "[object object]".
- A note created with tags ["[object Object]"] would match and be returned, both today and after the change.
- R-50.1 is limited to its example, so it is fine. The flow line and OUT-9 promise more than that.

NIT-4 — the create flow (§5.3 step 1, lines 195–199, the step r3 changed) leaves out the malformed-JSON-body failure.
- It lists `text required`, `invalid tags` and 413, but not the parser's 400 with a stack page for a body like `{`.
- That failure is kept by R-71.3 (line 478), §8.2 (line 653) and §14 (line 933), and the operator flow lists its delete twin (line 172).
- After r3, a caller of POST /notes can get three different 400s (two JSON bodies, one HTML stack page). The flow walk does not show the third.

NIT-5 — the R-71.3 control cannot tell apart the two things it should separate (reasoned, not run).
- It asserts status only (D-15).
- If the parser were wrongly skipped on POST /notes, req.body would be undefined, so `req.body ?? {}` (src/server.js:10) leads to 400 "text required". That is the same status.
- r3 adds a third 400 on this route. R-40.1 would catch a parser that never runs at all, but R-71.3 itself does not do its job as a control.

NIT-6 — the operator flow has no step for publishing the server's public address.
- §5.3 step 5 (line 223) and §2 line 38 say the operator publishes the public address to the workspace's callers.
- §5.2 has no such step; only §16 step 2 (line 1102) does. So walking the operator role, the step a workspace caller depends on is missing.

NIT-7 — HEAD at the boundary.
- §16 step 1 (line 1101) quotes the user's words as "only GET /share/<token> is exposed to the public".
- §2 line 38, §3 change 5 (line 101, the text that will be copied into docs/product.md), §5.2 step 2 (line 164), the glossary (line 1125) and §16 step 2 say GET and HEAD.
- §7.2 line 619 says whether the boundary forwards HEAD "is not established".
- So the user's document would gain HEAD, which is beyond the words quoted as the user's.

NIT-8 — the R-56 criteria (lines 516–530) do not state the server's WORKSPACE_KEY, although §6 line 258 says every criterion does. The key does not matter to these cases. The same gap exists in many older criteria.

NIT-9 — some flow steps cannot be settled from the spec (none is r3-specific; all are today's behaviour under the freeze):
(a) A tag containing a comma, e.g. ["a,b"], can be stored (R-44), but no filter can ever match it, because the query is split on commas. Neither §5.3 step 1 nor step 3 says so.
(b) `?tags=&tags=` and `?tags[]=` reach the code as truthy arrays, so they become "," or "" and act as a filter for the empty tag (reasoned from src/server.js:21–22 and qs). §3 change 3 (line 89) says "An empty `tags` means no filter". From the spec alone I cannot tell whether these count as an "empty tags".
(c) The operator's start step (§5.2 step 1) does not say what happens when PORT is already in use.
(d) D-16's "a space is allowed only between characters" (line 83, §7.3 line 625) does not say whether "a  b", with two inner spaces, is usable.

NIT-10 — §13.3 item 3 (line 800) rejects "a try/catch in each handler", but r3's fix (line 763) is a try/catch inside two old handlers. Line 798 limits the rejection to the share routes, but a reader can easily take the two as contradicting each other.

ROLE WALK — the steps I could follow without a finding above
- Operator (§5.2):
  - start, including the unusable-key warning (same text in line 163, R-10.1, R-68.1 and R-69.1);
  - the delete success path and every 401, 404 and before-route case, consistent with R-6.1's order and §3 change 2;
  - rotating the key, losing access, and revoking a link on someone's behalf.
- Workspace caller (§5.3):
  - create, including text being checked first and D-29's no-id-used. This matches R-43.4/R-56.10, R-56.8/R-56.9 and §8.1 line 639. Reasoned from src/server.js:14: today's object literal takes the id before tags.map throws, so R-56.8 and R-56.9 fail on the baseline as §15.5 item 2 expects.
  - the body values IN-9 and R-56.1–R-56.6 call malformed all throw in today's code (reasoned): .map is not a function for a string, null, a number, a boolean or an object, and String() throws for {"toString":1}. `?tags[toString]=x` throws in String() at line 22. Only the string, null and query cases are marked as observed (line 69); the rest are reasoning, mine and the spec's.
  - list, filter (R-15 to R-20), share, re-share, revoke, share after revoking, and delete without the key.
- Link reader (§5.4): open, all 404 cases, header behaviour, case changes, percent-encoding, trailing slash, losing access and other routes. These are consistent with R-24 to R-39 and §13.2. The only gap is NIT-7.
