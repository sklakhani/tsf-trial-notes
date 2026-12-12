# S9 (r3): findings from the flow walk and the panel, merged and ruled

Candidate: `tsf/spec/SPEC.md` and `TRACE.md` at `caafd33`. Reports: `flowwalk/report.md` (claude `opus`), `panel/fresh-2.md` (codex, complete re-read; `fresh-1-partial.md` was partial and is superseded), `panel/skeptic.md` (claude `opus`), `panel/builder-2.md` (codex, complete re-read; `builder-1-partial.md` superseded). No seat raised a Blocker, so there is no re-read panel. Ruled by the supervisor, most severe first.

| # | Item | Severity | Class | Ruling |
|---|---|---|---|---|
| F1 | §13.2 ~l.777: the r3 clause "except the malformed-tags cases…" sits before a colon, so the parser's 400/413 and the undecodable-path 400 read as the malformed-tags cases, against R-38.4, R-51.1, R-71.3 | Major | PROPOSE FIX | Move the exception so that the colon's list stays "today's error pages"; the malformed-tags 400 is named as the one exception after it |
| F2 | What "malformed" means: D-28 A keeps `?tags[x]=1` (200 []) and `[{"a":1}]` / `[1,true]` (stored as text). The user's sentence "a malformed tags value … returns 400" can be read more widely. §5.3 l.214 itself calls the kept cases "other malformed queries" | Major | ESCALATE (user) | A wider reading removes what the product does today (`?tags[x]=1` → `[]`; `[1, true]` stored), which is the user's call by section 5's list. Put to the user as QUESTION FOR YOU, with D-28 A recommended. Whatever the answer, l.214's word "malformed" is changed to match |
| F3 | D-28 and D-29 are supervisor decisions made after REVIEW 2 and not reviewed by the user; the spec does not say so. The user's "message just before this one" never arrived | Major | PROPOSE FIX + ESCALATE | The "Changes in r3" note states that D-28 and D-29 are supervisor decisions not yet reviewed by the user. Both, and the lost message, are put to the user in the same question as F2 |
| F4 | The new 400 is not in `docs/product.md`, the source of truth (README.md:3) | Major | ESCALATE (with F2) | The recommended option in F2's question adds one line to §3's change for F2 in `docs/product.md`. D-28's "no document changes" is revised if the user agrees |
| F5 | "Every other tags value is answered as today" (§3 B05 row, OUT-9, §13.2, §14) conflicts with the AND change (R-15) | Major | PROPOSE FIX | Reword everywhere as "read (parsed and converted) as today; matched under AND (R-15 to R-20)" |
| F6 | How the entry block learns that `makeApp` found the key unusable is not defined (§13.2 l.730–746) | Major | CONTEST | §13.2 says "the interface is fixed by the ticket"; §13 gives parts and boundaries, and this is a technical interface settled in the tech plan (B2) and its ticket. It is TECHNICAL, not PRODUCT, and two builders differ only in code shape, not in what a user gets (the warning text and when it prints are fixed by R-10.1, R-68.1, R-69.1) |
| F7 | §15.5 requires every test name to carry its criterion id, yet R-53.1 keeps two existing tests byte for byte, and R-2.1 changes the delete test; §15.2 says "may" | Major | PROPOSE FIX | §15.5: new tests must carry the id; the three existing tests keep their names, and their criteria (R-2.1, R-53.1) are evidenced by the test-to-criterion table in the acceptance record. §15.2's "may" becomes "must" for new tests |
| F8 | Stale status: §7.2 l.605 "(A-3 and A-5, the user's calls, not yet reviewed…)" and its "if A-5 option 2 is chosen" clause; TRACE l.30 "A-5 (unreviewed)"; the "Changes in r3" note lists sections inaccurately | Major (raised as Nit and Major) | PROPOSE FIX | Update both; correct the note's list of sections (§1, §6, §10, §11, §12, §17 also carry r3 text) |
| F9 | Not the smallest thing: Should is required, so many unrequested edges are mandatory (D-16, R-5, R-14, R-36, R-70, R-71, D-20, D-25) | Major | CONTEST | The user reviewed and kept every one of D-1 to D-27 in REVIEW 2 ("accept the rest, as recommended: keep all of the panel and supervisor entries as chosen", tsf/source/2026-12-12-run5-review.md). §6 l.250–253 defines Should as required this cycle, and the user asked for R-56 as "a Should requirement" in those terms |
| F10 | The text §3 adds to `docs/product.md` (changes 2 and 5) is dense, and the user saw it only as one line | Major | CONTEST | D-11 ("change both as written") was kept by the user in REVIEW 2. The exact text is in §3, which the user approves with the specification at the gate |
| F11 | "No other routes exposed" has no in-app answer; a share-only listener was dismissed | Major | CONTEST | A-5, reviewed by the user in run 4: "Keep the API as it is and keep the specification as it stands." The boundary is the user's, by their own words |
| F12 | A forgotten token drawn again for another note would show that other note; the consequence is not stated (§5.3 l.225–228, §7.3) | Major | PROPOSE FIX | One sentence stating the consequence and its odds (1 in 2^256 per draw), under D-5 and D-6 as kept |
| F13 | Deployment prerequisites (who may reach the workspace, public origin, proxy, key distribution, saving notes before restart) are left to the operator | Major | CONTEST | §16 gives them as the user's steps; the factory deploys nothing (RULES rule 3); A-5 is the user's reviewed answer. They are USER STEPs, not specification gaps |
| F14 | §13.3 item 3 rejects "a try/catch in each handler" while r3 uses one in the old handlers | Nit | PROPOSE FIX | Say the rejection is for the share routes |
| F15 | §1 "three changes and one fix, and nothing else" vs the body-under-/share/ change and D-29 | Nit | PROPOSE FIX | Qualify, pointing to §3 and D-29 |
| F16 | §7.3 l.628 "no way to ask whether a note is shared without changing it" is not exactly true | Nit | PROPOSE FIX | "…without risking creating a link when there was none" |
| F17 | §5.4 l.241 "a body … cannot fail" overclaims | Nit | PROPOSE FIX | "body parsing cannot reject the request" |
| F18 | §8.1 says ids are process-local; §12/§13.2 say per `makeApp` instance | Nit | PROPOSE FIX | "per app instance (one per process in production)" |
| F19 | §6 l.255–261 says every criterion names key, state, request, status and body; review-only criteria and many others do not | Nit | PROPOSE FIX | State the convention for behaviour criteria, and that review-only criteria are marked as such and a criterion names the key only where it matters |
| F20 | §8.1 l.643 says the link structure is unspecified beyond a map, while §13.2 requires a `Map` and a reverse index | Nit | PROPOSE FIX | Point to §13.2 |
| F21 | §13.6 says "two" experiments and names three | Nit | PROPOSE FIX | "three" |
| F22 | `?tags[x]=1` "gives []" is stated without condition (§5.3 l.211, OUT-9) | Nit | PROPOSE FIX | "gives [] unless a note carries the tag `[object object]`", as today |
| F23 | The create flow omits the malformed JSON body (`{`) answer, kept by R-71.3 | Nit | PROPOSE FIX | Add it to §5.3 step 1's failures, as today's parser 400 with a stack page |
| F24 | The operator flow has no step for publishing the public address | Nit | PROPOSE FIX | Add the step to §5.2, pointing to §16 step 2 |
| F25 | The user's words say only GET is exposed; the spec and the docs text say GET and HEAD | Nit | PROPOSE FIX | §16 step 1: one sentence that HEAD is the same request without a body, answered by the same route (§7.2); no behaviour change |
| F26 | The R-56 assertion "no stack line and no file path" is redundant once the body is asserted exactly | Nit | PROPOSE FIX | Say the exact body is the check, and the no-stack wording is what it guarantees |
| F27 | R-71.3's status-only control cannot tell a skipped parser from a running one | Nit | DECLINE | r2 matter under D-15 (kept by the user); R-40.1 catches a parser that never runs |
| F28 | The catch has no log line; `HEAD /notes?tags[toString]=x` unspecified | Nit | DECLINE | The catch covers only today's conversion expression (§13.2); HEAD follows GET in Express |
| F29 | README's Run block does not show `WORKSPACE_KEY` | Nit | DECLINE | §3 change 1 (D-11, kept by the user) adds `WORKSPACE_KEY` to README; the Run block is the user's wording |
| F30 | Comma inside a stored tag; `?tags[]=` and `?tags=&tags=`; PORT in use; two inner spaces in a key | Nit | DECLINE | Today's behaviour, kept under the freeze; not promised beyond the stated criteria |
| F31 | "Short" notes have no length bound | Nit | DECLINE | Descriptive (README.md:3); the 102,400-byte body limit (R-51) is the only bound, as today |
| F32 | Project/process terms (gate, ticket, factory, S-stages, D-n) are not defined locally | Nit | DECLINE | They name the records the specification cites (§17); a builder works inside the factory that defines them |

## Every raw finding and question, mapped

| Seat | Finding / question | Item |
|---|---|---|
| flow walk | MAJOR-1 | F1 |
| flow walk | MAJOR-2 | F2 |
| flow walk | NIT-1 (a) note's section list; (b) stale status | F8 |
| flow walk | NIT-2 | F5 |
| flow walk | NIT-3 | F22 |
| flow walk | NIT-4 | F23 |
| flow walk | NIT-5 | F27 |
| flow walk | NIT-6 | F24 |
| flow walk | NIT-7 | F25 |
| flow walk | NIT-8 | F19 |
| flow walk | NIT-9 (a)–(d) | F30 |
| flow walk | NIT-10 | F14 |
| fresh | 1 (malformed contract) | F2 |
| fresh | 2 (token reuse) [PRODUCT] | F12 |
| fresh | 3 (stale status) | F8 |
| fresh | 4 (HEAD, withdrawn by the seat) | F25 |
| fresh | 5 | F17 |
| fresh | 6 | F18 |
| fresh | 7 | F19 |
| fresh | 8 | F20 |
| fresh | 9 (key-report interface) | F6 |
| fresh | 10 (test names) | F7 |
| fresh | 11 (deployment) [PRODUCT] | F13 |
| fresh | 12 ("short") [PRODUCT] | F31 |
| fresh | 13 | F21 |
| fresh | undefined terms | F32 |
| skeptic | MAJOR-1 | F2 |
| skeptic | MAJOR-2 | F3 |
| skeptic | MAJOR-3 | F4 |
| skeptic | MAJOR-4 | F9 |
| skeptic | MAJOR-5 | F10 |
| skeptic | MAJOR-6 | F11 |
| skeptic | NIT-1 (D-29) | F3 |
| skeptic | NIT-2 | F8 |
| skeptic | NIT-3 | F14 |
| skeptic | NIT-4 | F15 |
| skeptic | NIT-5 | F28 |
| skeptic | NIT-6 | F29 |
| skeptic | Q1 [PRODUCT] malformed scope | F2 |
| skeptic | Q2 [PRODUCT] lost message | F3 |
| skeptic | Q3 [PRODUCT] D-29 | F3 |
| skeptic | Q4 [PRODUCT] docs line | F4 |
| skeptic | Q5 [PRODUCT] meaning of Should | F9 |
| skeptic | Q6 [PRODUCT] docs paragraphs | F10 |
| skeptic | Q7 [PRODUCT] unrequested edges | F9 |
| skeptic | Q8 [PRODUCT] share-only listener | F11 |
| skeptic | Q9 [PRODUCT] README WORKSPACE_KEY | F29 |
| skeptic | Q10 [TECHNICAL] which shapes throw | F2 (the definition is behavioural: whatever today's conversion throws) |
| skeptic | Q11 [TECHNICAL] no-stack predicate | F26 |
| skeptic | Q12 [TECHNICAL] logging | F28 |
| skeptic | Q13 [TECHNICAL] D-28 B and C | F2 |
| builder | 1 | F5 |
| builder | 2 | F6 |
| builder | 3 | F7 |
| builder | 4 | F8 |
| builder | 5 | F16 |
| builder | Q [PRODUCT] "as today" vs AND | F5 |
| builder | Q [TECHNICAL] key-report interface | F6 |
| builder | Q [TECHNICAL] test ids for existing tests | F7 |
| builder | Q [TECHNICAL] ticket order | for B3 (tickets); no change to the specification |
| builder | ticket estimate: 4 | reported beside the readiness table |
