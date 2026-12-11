# S6 delta 2 (s6check): the supervisor's wording edits

Date 2026-12-11. Compared records `78cd7c8` to `1ad9e4a` (read only): `tsf/checks/S6/supervisor-edit-2.md` and `git diff 78cd7c8 1ad9e4a -- tsf/spec/SPEC.md`. Locators are lines of `SPEC.md` at `1ad9e4a`. **[read]** file text; **[ran]** executed today.

## 0. Verdict

**D-1: PASS. Opus's N-1: PASS. D-2: FAIL (the edit went to the wrong line). One SHOULD FIX, 3 NOTES, no MUST FIX.**
The diff has five changed lines, one per edit below, and nothing else in `SPEC.md` [ran: `git diff 78cd7c8 1ad9e4a --stat -- . ':(exclude)tsf/checks'` lists only `tsf/spec/SPEC.md`, 5 insertions and 5 deletions]. The other files in the range are check and ledger files. One of the five lines is outside sections 10-16 (see D-2).

## 1. Item by item

### D-1 (process-talk in section 16): PASS
My D-1 asked for three deletions. All three are made, and nothing else in those cells changed:

| Place at `1ad9e4a` | Before | After |
|---|---|---|
| `:794` clean HOME row | "... are supplied by the run brief. | ... Their contents were not inspected for this S6 draft." | "... are made empty for each worktree (RULES §5.2)." and the second cell ends "no real credentials or user npm config." |
| `:798` `PORT` row | "... for a spawned `node src/server.js`. No live server was started in S6." | "... for a spawned `node src/server.js`." |
| `:801` startup row | "R-9, R-10, R-68, R-69; availability of this future candidate has not been executed in S6." | "R-9, R-10, R-68, R-69. The vetted `node src/server.js` already ran in the namespace in S3 (RESEARCH, Opus's X2/X3)." |

The last cell gained a new sentence, which the supervisor's note does not mention. I checked it: RESEARCH's experiment table lists X2 as `unshare -n sh -c "ip link set lo up && (PORT=4301 node src/server.js > …/x2-server.log 2>&1 &) && node …/x2-probe.mjs 4301; kill <pid>"` and X3 "as X2, with PORT=4302" (`RESEARCH.md:696-697`), and the text says X2/X3 ran "against the unchanged vetted `node src/server.js`" (`:423`). So the claim is true. It is the unchanged baseline server, not the future candidate; the sentence says "the vetted `node src/server.js`", which is accurate and does not claim the candidate ran.

### Opus's N-1 (section 14, D-21 experiment): PASS
Row "Malformed share paths and route errors" (`:769`) now says: "D-21 chooses a synchronous sub-router; its throwaway experiment ran and confirmed the router's error handler receives decode errors (tsf/checks/S7/opus/experiment.md; section 13.6)." and the owner cell drops "**supervisor** resolves D-21 if the experiment fails".
Verified: `tsf/checks/S7/opus/experiment.md` exists at `1ad9e4a` [ran: `git cat-file -e`]; its line 86 reads "The router's terminal handler receives the decode error for its own patterns (all three new routes) ... D-21 A is confirmed. Option B is not needed", and it lists `GET /share/%E0%A4%A`, `POST`, `PUT` and `DELETE /notes/%E0%A4%A/share` all raising `URIError: Failed to decode param` to the handler (`:67-70`); `SPEC.md` section 13.6 exists (`:731`). The experiment ran in the namespace (`unshare -n ...`, `experiment.md:16`). I did not re-run it.

### D-2 (body-limit wording in the Limits list): **FAIL**
*What I asked for.* My D-2 (delta.md) was about the section 14 Limits bullet: "No pagination; the existing JSON parser rejects the observed 102,401-byte body (R-51)." and the fix "a JSON body over 102,400 bytes is refused with 413".
*What was done.* The edit is at `:528`, in **section 7.3**: "The JSON body limit is 102,400 bytes; the observed 102,401-byte body gives 413 (RESEARCH O-B10)" became "A JSON body over 102,400 bytes is refused with 413 (RESEARCH O-B10)". The Limits bullet is unchanged: it is still at `:778`, still "the existing JSON parser rejects the observed 102,401-byte body (R-51)" [read].
*Why.* My delta wrote "Section 7.3 already says it that way", which was imprecise: 7.3 said "limit is 102,400 bytes; the observed 102,401-byte body gives 413", which is true, and the form I wanted already stood in section 8.1 (`:539`) and section 5 (`:131`). The pointer to 7.3 sent the edit to the wrong place. That is my error, and I own it.
*Consequence.* The wording I flagged is still in section 14. And one line outside the five sections (section 7, which was settled in S5) was edited. The edit does not change meaning and it agrees with R-51, `:131` and `:539`, so it is harmless.

## 2. Defects

### MUST FIX
None.

### SHOULD FIX
**E-1. Section 14 Limits, `SPEC.md:778`: change the body-limit wording.** Exact fix: replace "No pagination; the existing JSON parser rejects the observed 102,401-byte body (R-51)." with "No pagination; a JSON body over 102,400 bytes is refused with 413 (R-51)." (Reason: 102,400 bytes is accepted and 102,401 is refused [RESEARCH O-B10, run]; "the observed 102,401-byte body" reads as if only that size failed.) This is the D-2 I asked for, applied where it belongs. It is one line.

### NOTES
- **E-2.** The `:528` edit in section 7.3 is outside the five sections. It is harmless and consistent, so it can stay; if the supervisor wants "only those five sections" kept strictly, it may be reverted with no loss.
- **E-3.** The `PORT` row still says "not assigned for this draft" (`:798`, first cell). That is the same kind of drafting remark I asked to remove. Suggested: "From the supervisor when needed: an assigned digits-only port (RULES §5.1-5.2)." Also the HOME row still opens "this worktree's factory-provided ..." where "a worktree's" is meant, now that the name is `<worktree name>`.
- **E-4.** The earlier notes D-3 to D-7 of `delta.md` (CI runner not named in section 12; two key mechanisms in one cell; step 6 holding two items; the advisory rate limit; R-36.5 against the section 13 text about bare `/share`) are untouched, as the supervisor's note says. I do not re-raise them as defects.

## 3. What I did and did not verify
- **Ran:** `git diff 78cd7c8 1ad9e4a` of `SPEC.md` and its `--stat` outside `tsf/checks`; `git cat-file -e 1ad9e4a:tsf/checks/S7/opus/experiment.md`; `git show 1ad9e4a:tsf/spec/SPEC.md` into the scratchpad to read the lines at their numbers.
- **Read:** `supervisor-edit-2.md`; `experiment.md` lines 11-16, 60-90; RESEARCH lines 423 and 694-697; section 13.6 exists by heading.
- **Not run:** the D-21 experiment; any test; the product.
