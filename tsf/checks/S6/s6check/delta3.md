# S6 delta 3 (s6check): E-1 and E-3

Date 2026-12-11. Compared records `1ad9e4a` to `0007723cb46271e469e6f3a23c9962c169fc2624` (HEAD; two commits: `b5c154f`, `0007723`), read only: `git diff 1ad9e4a HEAD -- tsf/spec/SPEC.md`. Locators are lines of `SPEC.md` at HEAD. **[ran]** executed today; **[read]** file text.

## Verdict: PASS. E-1 closed. E-3 closed. Nothing else moved. No defects.

**What changed [ran: `git diff 1ad9e4a HEAD --stat`].** Two files: `tsf/spec/SPEC.md` (3 insertions, 3 deletions, three lines) and `tsf/checks/S6/s6check/delta2.md` (my own file, added to the records). Nothing else, so no other line of the specification moved.

| Item | Line | Before | After | Result |
|---|---|---|---|---|
| **E-1** section 14 Limits | `:778` | "No pagination; the existing JSON parser rejects the observed 102,401-byte body (R-51). Notes have no timestamps (§8)." | "No pagination; a JSON body over 102,400 bytes is refused with 413 (R-51). Notes have no timestamps (§8)." | **PASS.** It is the exact text I gave in E-1. It is true: 102,400 bytes is accepted and 102,401 is refused (RESEARCH O-B10, run, and R-51 [read]). The tail "Notes have no timestamps (§8)." is unchanged |
| **E-3** HOME row (the "this worktree's" part) | `:794` | "this worktree's factory-provided `/root/work/tsf-wt/home/<worktree name>`, ..." | "the factory-provided `/root/work/tsf-wt/home/<worktree name>`, `tmp/` and `npmrc-global-empty` are made empty for each worktree (RULES §5.2)." | **PASS.** The agent-specific "this worktree's" is gone; the second cell is unchanged |
| **E-3** `PORT` row ("not assigned for this draft") | `:798` | "an assigned digits-only port (RULES §5.1–5.2); not assigned for this draft." | "an assigned digits-only port (RULES §5.1–5.2)." | **PASS.** The drafting remark is gone, and the sentence ends cleanly: the first cell closes with "(RULES §5.1–5.2)." and the column bar follows. `0007723`'s punctuation fix is correct: no stray semicolon or double full stop remains [read] |

**Section 7.3 (`:528`).** The edit that landed there in the earlier round (`1ad9e4a`) is still in place and unchanged in this diff. It is not touched again, so it is not a new movement. I had noted it as harmless (delta2 E-2).

## What I did and did not verify
- **Ran:** `git rev-parse HEAD`, `git log 1ad9e4a..HEAD`, `git diff 1ad9e4a HEAD --stat` and `-U0` of `SPEC.md`.
- **Read:** the three changed lines, and RESEARCH O-B10 and R-51 for the limit (already checked in earlier rounds; not re-run).
- **Not run:** tests, the product, any fetch (no outside fact is involved in these three lines).
