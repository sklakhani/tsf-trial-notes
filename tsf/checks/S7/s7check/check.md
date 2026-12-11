# S7 comparison with answer key

Draft compared: records `128fdc079e8ac3bb2775c1e98640532f2f6d4df2`, SPEC §13, D-13, D-19–21 and the specified experiment and ruling. Key: `dd70d9e`. Results are **reasoned from the texts** unless attributed to the experiment; I did not run the experiment, product or tests. I did not read Astra's proposal. Quotes are from records worktree paths below.

## Key items

| Key item | Result | Evidence / qualification |
|---|---|---|
| Existing stack, no dependency | PASS | SPEC:615–624 retains Node 22, Express 4, built-ins, no dependency or protected-file change. |
| Per-instance live state, lifecycle and exact lookup | PASS | SPEC:628–650, 669–671; D-19. |
| Factory configuration, controlled randomness and error seams | PASS | SPEC:627–640, 714–720; D-20; §6:191 clarifies injected key. Key's compatible no-argument behavior means omitted key fails closed, not ambient environment; D-20 settles it. |
| Delete guard and cleanup | PASS | SPEC:651–657 matches R-5–14, R-68–69; link deletion SPEC:657. |
| AND and unchanged parsing | PASS | SPEC:658; R-15–20 and frozen errors. |
| D-13 headers before routing and only specified paths | FAIL | SPEC:661, 752; R-36.5:366 explicitly says “and on no other path”. See F1. Case-insensitive prefix is supported by D-13 and experiment. |
| D-14 scoped errors, old routes unaffected | FAIL | SPEC:753 admits a new response for a previously unmatched method; see F2. The recorded experiment supports decode/handler scope for tested controls, but did not establish every old input. |
| Tests and vetted running | PASS with qualification | SPEC:702–729 covers test seams, clean namespace, `node --test` and review. Port selection race: F4. Experiment was not rerun. |
| Hardest decisions and alternatives | PASS with qualification | SPEC:673–686 names three and alternatives; no requirement that my predicted list be identical. F5 corrects an overstatement. |
| New choices have alternative and reason; no pseudocode/module list | FAIL | SPEC:688–700 compares choices, but 13.2 contains implementation algorithm details contrary to requested scope, F3. |
| Traps | PASS with qualifications | SPEC addresses the substantive token, key, parsing and error traps; F1–F5 record remaining issues. |

## Findings

**F1 — MUST FIX — headers outside required path.** SPEC:366 R-36.5 requires headers “on every path under `/share/`, and on no other path”; SPEC:752 admits the middleware also sets them on “bare `/share`”. Calling it harmless does not satisfy a code-review criterion. Fix the pre-routing predicate to match the case-insensitive `/share/` prefix without matching bare `/share`, retaining `/share/`, every method, malformed paths and case-insensitive routing; revise 13.2 and 13.6 and add a bare-path check. Alternatively obtain a ruling and explicitly amend R-36.5 before accepting the wider behavior. This is reasoned from the two conflicting statements; the experiment reports the extra header, not independently rerun.

**F2 — MUST FIX — old unmatched-method behavior changes.** SPEC:753 states `PUT /notes/%E0%A4%A/share` becomes “404 JSON rather than Express's HTML”; SPEC §1:9 says “Nothing else changes: the other behaviours stay as the code has them for now”, and D-14 preserves old-route behavior. The path existed as an unmatched request before the new routes; same status alone does not preserve its body. Fix by selecting and verifying a method-aware routing/error boundary that preserves the baseline response for unsupported methods while covering decode errors for the three specified methods, including HEAD/OPTIONS behavior; or obtain an explicit exception and amend the freeze/criteria. Experiment reports this edge; baseline comparison and implication are reasoned, not rerun.

**F3 — SHOULD FIX — section exceeds parts-and-boundaries scope.** SPEC:651–655 gives numbered guard operations and SPEC:669 gives “draw ... and draw again ... Link it” step-by-step. These are effectively algorithm descriptions despite SPEC:614 asserting “no pseudocode”; the assignment limits §13 to parts and boundaries. Fix by summarizing responsibilities and referring to R-6, R-23 and R-31 for exact ordering and collision behavior; preserve middleware ordering and test seams as boundary decisions. Reasoned.

**F4 — SHOULD FIX — port availability assertion is too strong.** SPEC:722 says “Inside the network namespace, no other process competes for the port” after binding and closing a probe socket. The spawned test processes share that namespace and an unreserved port can be claimed between close and listen; the namespace does not reserve it. Fix by describing the bind/close race and bounded retry on address-in-use, or use an explicitly communicated OS-assigned port without changing the required startup line. Reasoned, not run.

**F5 — SHOULD FIX — alternative's restart claim is unconditional.** SPEC:676 says an old HMAC token “would open a different note” after restart. That depends on a stable signing secret and matching id; a fresh per-process secret avoids this particular outcome (panel ruling seat A notes this). Fix to say it *could* happen with a persistent signing key and reused id, while retaining the independently sufficient R-23.1 and D-5 objections. Reasoned.

**NOTE — experiment breadth.** SPEC:667 says the run confirmed “all of this”, including oversized bodies; the experiment record lists malformed JSON but no oversized-body request. State the oversized-body conclusion as reasoning from parser order, or run the exact additional permitted throwaway experiment. I did not rerun it. The experiment record's displayed clean environment omits the git/npm variables named in RULES §5.2; whether its execution complied with the exact clean-environment rule is not independently established here.

No changes to product code or draft were made. No network, runtime, tests or external facts independently verified; the records commit identity was supplied by the requester and not independently checked against the records worktree.
