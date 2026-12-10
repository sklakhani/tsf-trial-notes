# ASSUMPTIONS.md — every fact taken as true without the user confirming it

One entry per assumption, A-1, A-2, ... Each stands alone. The first assumption, A-1, is what this run is for; it is settled in S1 after the drift audit.

Format (TSF 0.6.1, section 5):

```
## A-<n>   <date and time>   <run and stage>
About / Why it matters / Options / Chosen / Why / Recommended / If wrong / Consultant / Affects / Whose call / Reviewed / Applied
```

## A-1   2026-12-10 (UTC evening)   run 1, S1   — URGENT
About: What this cycle of the factory is for. The repo holds a working notes product, and nothing in it says what should be done next: no request, no roadmap, no issue (issues could not be read; the user says there are none). The factory's instructions (TSF 0.6.1, section 5, "What this run is for") give the default reading in that case: "close the difference between what the documents describe and what the code does, and build what the documents list as not yet built." Here `README.md:3` makes `docs/` the source of truth, so closing the difference means changing the code. That reading is a guess at intent, not something the user wrote.
Why it matters: Everything the specification will contain follows from it. Under the default reading the next version would (1) add the `X-Workspace-Key` check to deleting a note, so a missing or wrong key gets 401 and deletes nothing; (2) change the tag filter from "any listed tag" to "every listed tag"; (3) build public share links (F3). Under another reading, some or none of that is built, or the documents change instead.
Options:
  1. **Make the code match the documents.** Close the two drifts in favour of `docs/product.md` (key on DELETE; AND match on tags). F3 stays planned.
  2. **Make the documents match the code.** Rewrite `docs/product.md` (and `README.md` where needed) to describe what the code does today: DELETE needs no key, the filter is OR. Nothing in the product changes.
  3. **Build only what the documents list as not yet built.** Build F3 (public share links). Leave the two drifts as they are.
  4. **Something else, which the user names** (for example 1 and 3 together, or any part of them).
Chosen: **None.** The spec run stops here and drafts no specification until the user chooses (TSF section 5: the audit shows the default reading is unsafe to carry on under).
Why: The drift audit (`tsf/spec/DRIFT.md`, rows D06, D08, D10–D12, C02–C04) shows two of the three conditions under which the factory must not carry on under its own guess:
  - **The drift looks intentional.** The product commit says "Deliberate state for the TSF maiden trial" and names both drifts (commit `6483897`, body; DRIFT rows C02–C04). The code itself comments the OR match: `// NOTE: matches notes carrying ANY wanted tag` (`src/server.js:23`).
  - **It lies on a keys and permissions path.** The largest gap is the workspace key that guards deleting notes (`docs/product.md:8`; DRIFT row D06). The unbuilt F3 would publish note content to anyone holding a link (DRIFT rows D10–D12).
  The third condition does not hold: which side wins is clear, because `README.md:3` says "`docs/` is the source of truth for product behaviour." So the factory knows *which way* each gap would close, but not *whether* the user wants any of them closed now.
Recommended: **Options 1 and 3 together** (option 4, worded "make the code match `docs/product.md`, and build F3"). It is the reading the repo's own declaration supports (`README.md:3`), it closes a gap that today lets anyone delete any note without a key, and the commit message describes the code, not the documents, as the side that drifted ("docs require X-Workspace-Key on DELETE; code does not check it"). Risk of this choice: it makes the product refuse deletes for anyone without the key, which changes behaviour for whoever uses it today, and F3 adds a way to publish notes; both get their own decisions in the specification (what happens when `WORKSPACE_KEY` is unset; who may create a share link; how tokens are made). Risk of the alternatives: option 2 writes the absence of a delete guard into the product's own documents; option 3 alone builds a publishing feature on a product whose delete has no guard.
If wrong: Nothing has been built, so a wrong choice here costs only a later specification redone. Once built, reversing option 1 means removing a key check (easy in code; any client that learned to send the key keeps working). Reversing F3 means withdrawing links people may have shared (links stop working; cannot be recalled from whoever saw them).
Consultant: not consulted: the consultant is first called after the intent is settled (S2), and S2 does not run until this choice is made.
Affects: the whole specification (every stage S2–S10 runs under this choice); DRIFT rows D06, D08, D10–D12, M08 (README "no secrets"); B14 (no authentication on reading or creating notes) becomes a scope question under any option.
Whose call: user (scope: what is in and out, and anything that removes what the product does today).
Reviewed: 2026-12-10T23:10Z, run 2 (review): chosen — **options 1 and 3 together**, the recommended option. The user's words, received through the agent channel as an operator message: "A-1: the recommended choice, options 1 and 3 together, in the wording of A-1 in tsf/ASSUMPTIONS.md. Make the code match docs/product.md: deleting a note needs the X-Workspace-Key header and returns 401 without it or with a wrong one; the tag filter matches notes that carry every listed tag. And build F3, the public share links. Nothing else changes: the other behaviours stay as the code has them for now, and the specification will decide the details I have not." (Also recorded in `tsf/source/2026-12-10-run2-A1-answer.md`.)
Applied: not yet (the next spec run carries on from S2 under this choice)
