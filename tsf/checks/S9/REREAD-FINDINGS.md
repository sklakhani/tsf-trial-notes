# S9 re-read: the second and last reading, after the Blocker

Section 8: read again at most once, and only after a Blocker. A new panel read the changed document at records `434111b`. What still stands is not argued a third time. A remaining Blocker or Major becomes an entry, the user's call or a panel's by section 5's list. Clear defects are corrected, and checked by an agent that did not make them.

Seats, all new: Fresh reader (codex gpt-6.1-terra, `0dd09457`), Skeptic (claude opus, `958dfb42`), Builder (codex gpt-6.1-terra, `6d786bf1`). The two codex seats first returned partial reports because their tool output was truncated (kept as `report-first-partial.md`). Each was asked once to read the specification in 80-line chunks, and each then read every line.

| Finding | Seats | Class | Outcome |
|---|---|---|---|
| A-5 unreviewed; the share feature's safety rests on it | skeptic S-1 (Blocker); fresh; builder | ESCALATE (already an entry) | A-5's "Affects" now lists what option 2 would change (R-21.1, R-22, R-40.1, R-46, R-53, 7.2, section 3's change 5). The review run asks it first; W5 counts it |
| Section 15.2's R-36.5 row says POST share carries none of the headers, against R-70 | builder (Blocker); fresh; skeptic S-2 | PROPOSE FIX | Corrected: `no-store` per R-70, not Referrer or Robots; section 6 governs |
| X-2 uses `makeApp({key})`, not `workspaceKey` | builder (Major); fresh | PROPOSE FIX | Corrected |
| R-6.1 computes the key's digest per request; section 13.2 keeps it precomputed | builder; fresh | PROPOSE FIX | R-6.1 step 4 now compares with the digest `makeApp` computed once |
| Scope: R-40 to R-53 pin today's behaviour, including weaknesses | skeptic S-3 | ESCALATE | **D-27**, the user's call (scope); recommended: keep |
| Unreviewed decisions written into the source-of-truth document | skeptic S-4 | CONTEST | Section 3's wordings are part of the specification the user reviews. Nothing lands before the gate (rule 15), and section 3 changes if a decision changes in review |
| Today's tag parsing is not neutral under AND | skeptic S-5, P3 | ESCALATE | **D-9** moved to the user's call |
| "No other routes exposed" read in its weak sense without saying so | skeptic S-6, P2 | PROPOSE FIX | D-7 now says so, and points the strong sense to A-5 |
| A global no-stack handler never offered to the user | skeptic S-7, P6 | ESCALATE | Added to A-3 as option 1a |
| Startup testing over-engineered | skeptic S-8 | CONTEST | A spawned server must also show that the environment's key reaches `makeApp` (R-68 and R-69 send a delete to the spawned server; R-9 and R-10 check its output), which needs a known port (D-25). Corrected after Astra's delta 2 |
| The injection options exist for tests | skeptic S-9; builder | CONTEST | Decision panel 2 (D-20) settled it. The ticket fixes the exact interface (section 13.2) |
| Rotation and rollout erase notes, with no option offered | skeptic S-10, P5 | CONTEST | A-4 offers option 2 (persistence, a new cycle). Section 16 tells the user to save first |
| GET vs GET and HEAD at the boundary | skeptic S-11; fresh | PROPOSE FIX | 5.2, 7.2 and the glossary now say "`GET` and `HEAD`" |
| Docs insertions anchored by baseline line numbers | skeptic S-13 | PROPOSE FIX | Section 3 anchors each insertion by the text of the line before it |
| D-22's edge has no criterion | skeptic S-17 | PROPOSE FIX | R-39.4 added, with its TRACE id and its section 15 row |
| Builder: baseline run vs the new seams | builder | CONTEST | Section 15.5 already says the baseline ignores `makeApp` options |
| Nits: R-21.1 duplicates R-22.1; jargon in the user's document; README Run block; R-41's citation; R-6 a Must on technique | skeptic S-12, S-14–S-16 | DECLINE | Not worth a change |
| PRODUCT questions (skeptic P1–P11; fresh; builder) | all | — | Each is an entry now: A-2, A-3 (with 1a), A-4, A-5, D-1, D-3, D-4 (option B), D-5, D-7 (`{text, tags}`), D-9, D-27. Or it is answered at the cited place |
