# S9: the assembled specification, checked as a whole (Opus)

**What I read, read-only at records `b66c62d13220285e982a9ca4ef0a0cd02223b474`:**
- `tsf/spec/SPEC.md` (1030 lines) and `TRACE.md`;
- `tsf/DECISIONS.md` and `tsf/ASSUMPTIONS.md`, for cross-reference.

`git diff 4624394 b66c62d` changes no entry.

**Compared with** my own run-3 keys and proposal:
- `tsf/checks/S3/opus/key.md`
- `tsf/checks/S5/opus/key.md`
- `tsf/checks/S6/opus/key.md`
- `tsf/checks/S7/opus/proposal.md`
- `tsf/checks/S8/opus/key.md`

Also against §3 (Baseline), which the supervisor drafted in assembly and no stage has checked.

**Method.** I read §3 in full and the cross-references it makes (D-11, R-54, R-55, DRIFT). Then I ran greps across the whole spec for items stated in more than one section:
- the D-1 warning line (5 occurrences, one wording, identical to D-1);
- ports;
- the `/share/` predicate;
- escaped quotes;
- leftover wording from earlier rounds ("before section 13 is final", "bind-close-use", "being corrected": none left);
- the D-16 range.

`S:n` is a line of SPEC.md at `b66c62d`. I report only what is wrong or missing in the whole.

---

## 1. PASS / FAIL per key

| Key | Verdict | Notes |
|---|---|---|
| **S3 key** (the research facts the spec needs) | **PASS** | Each fact is carried by an entry or a section: the 401 challenge (D-12; R-14); repeated headers (D-2; R-5); HEAD/OPTIONS (D-13; R-36); the body limit (R-51); `NODE_ENV` (§16 step 6, never set by the factory); base64url aliasing (D-6; R-35); no robots.txt (OUT-6); Node 22 end of life (A-6; R-60); advisories (§11; §15.4); no new dependency (§13.1). |
| **S5 key** (§7, §8, §9) | **PASS** (N-4) | Checked in S5. Still consistent with the rest after assembly. One residual wording at S:583 (N-4). |
| **S6 key** (§10, §11, §12, §14, §16) | **PASS** | Checked in S6. §14's "Malformed share paths" row now cites the D-21 experiment as run (S:840), so my S6 delta N-1 is resolved. |
| **S7 proposal** (§13) | **PASS** | Every point is in §13, or was ruled otherwise and stated: the port (assigned ports below the ephemeral range, S:749, S:772); the `/share/` predicate (§13.2); D-22 (§13.6). |
| **S8 key** (§15) | **PASS** | Checked in S8. 96 of 96 criteria are mapped. The leftover "bind-close-use" sentence (my S8 delta N-1) is gone: S:934 now says "assigned". The X-2 range reads "a character outside 0x21–0x7E other than …" (S:923), so my N-2 is resolved. |
| **§3 Baseline** (not checked by any stage) | **FAIL** | M-1 (the exact wordings carry backslashes), S-1 (the B01–B18 row), S-2 (R-54.1 does not check §3's wording) |

## 2. Defects

### MUST FIX

**M-1. §3, the "Changes the documents need" table (S:66 and S:68): the exact wordings carry backslash-escaped quotes inside code spans.**

- The `To` cells for `docs/product.md:8` and `docs/product.md:15–17` contain:
  - `` `WWW-Authenticate: Workspace-Key realm=\"notely\"` ``
  - `` `{\"error\": \"unauthorized\"}` ``
  - `` `{\"error\": \"not found\"}` ``
- In Markdown, a backslash inside a code span is literal. So the wording as written is `realm=\"notely\"`, backslashes included.
- §3 then says: "The Builder copies them exactly; a reviewer checks them by diff (R-54, R-55)". Copied exactly, the user's `docs/product.md` would state a header and bodies that differ from D-12 (`WWW-Authenticate: Workspace-Key realm="notely"`), D-2 (`{"error": "unauthorized"}`) and D-7 (`{"error": "not found"}`). They would also differ from what R-14.1 and R-25.1 assert.
- **Source check:** the raw lines at `b66c62d` contain `\"` (`grep -n '\\"'` finds S:66 and S:68 only).

**Fix.** Take the two `docs/product.md` additions out of the table cells and give each one as a fenced block directly below the table, with plain quotes. Keep the `From`/`To` table for the two one-line changes. The two blocks, exactly:

> After `docs/product.md:8`'s sentence on the key:
> ```
> If `WORKSPACE_KEY` is unset, empty, has leading or trailing spaces, or has a character outside printable ASCII, every delete returns 401 and the server prints one warning at startup. A request carrying the header more than once returns 401. The 401 carries `WWW-Authenticate: Workspace-Key realm="notely"` and the body `{"error": "unauthorized"}`. Without the right key, a missing note also returns 401.
> ```
> After `docs/product.md:15–17`'s three bullets:
> ```
> Anyone who can reach the API may create or revoke a link (the operator exposes only `GET /share/<token>` to the public). `{url}` is a path, `/share/<token>`, relative to the server's address; the token is 32 random bytes in base64url. A note has at most one live link: sharing it again returns the same url. Deleting a note revokes its link. Links live in memory and end on restart. An unknown, revoked or malformed link returns 404 `{"error": "not found"}`. Share responses carry `Cache-Control: no-store`, `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex`.
> ```

In the table, those two rows' `To` cells become "the block below (1)" and "the block below (2)".

### SHOULD FIX

**S-1. §3, the drift table, row "B01–B18" (S:59): "Kept as it is" is too broad.** Five of those rows are changed, by design, by the three changes:
- **B11** (DELETE: 204, or 404 for a missing id): a keyless delete now answers 401 before any 404 (D-2; R-11).
- **B12** (only three routes are defined): three routes are added (D-7; R-39).
- **B14** (no credential on any route): DELETE now needs the key (D-1, D-2).
- **B16** (the startup log): a second line, the D-1 warning, is added on stderr when the key is unusable (D-1; R-10).
- **B18** (`makeApp()` exported; the entry guard): `makeApp` now takes options (D-20).

**Fix:** replace the row's last cell with:

> "Kept as it is (A-3, the user's call, not yet reviewed; section 6.4), except where the three changes touch them: B11 (a keyless delete answers 401 before 404, D-2), B12 (three new routes, D-7), B14 (DELETE needs the key), B16 (the D-1 warning line), B18 (`makeApp` takes options, D-20)."

**S-2. R-54.1 (S:481) does not check what §3 specifies.**
- R-54.1 checks only "its heading reads `## F3. Public share links (built)`, and it states the edges of D-1 and D-3 to D-8".
- §3 gives exact wordings that also carry D-2, D-12, D-13, D-14, D-16, A-4 and A-5, and says "a reviewer checks them by diff (R-54, R-55)".
- §15's R-54 row and its definition of done check "against D-11's exact wording". But D-11 gives an exact wording for README only, not for the `docs/product.md` additions.

So no criterion pins the `docs/product.md` text that §3 makes exact.

**Fix.** Replace R-54.1 with:

> "**R-54.1** Given the change is merged, when `docs/product.md` is diffed against the baseline, then the only changes are the three in §3's 'Changes the documents need': the F1 addition after the key sentence at line 8, the F3 heading at line 14, and the F3 addition after line 17, each word for word."

In §15 (R-54 row, and DoD item 4), replace "D-11's exact wording" with "§3's exact wording (README.md:11 as D-11 and R-55 give it)". Optionally, IN-7 (S:84) can say "as §3 words it (D-11)". The TRACE row R-54 needs no change.

### NOTE

- **N-1. Entries: D-11's edge list.** D-11 says the edges "D-1, D-3 to D-8" are added. §3's wordings also add D-2, D-12, D-13, D-14 and D-16. Both are consistent with the rest of the spec, but D-11 now understates them. **Fix (in DECISIONS, the supervisor's):** "the edges the specification decides (D-1 to D-8, D-12 to D-14, D-16), worded in SPEC §3".
- **N-2. §3, the `docs/product.md:8` addition: "has a character outside printable ASCII".** D-16's exact rule is 0x21–0x7E, with spaces only between characters. "Printable ASCII" usually includes the space (0x20), and the sentence already names leading and trailing spaces, so it reads correctly. A builder implementing from the user's document instead of D-16 could still misread it. **Fix (optional):** "…or has a character outside printable ASCII (a space is allowed only between characters)".
- **N-3. §3, the files table, `test/notes.test.js` "Three tests".** That is correct for the baseline. After the change, the file still holds three tests (two unchanged, R-53; one changed, R-2), and new tests live in other files (§13.5). There is no contradiction. Noted only because §15.5's "executed files are exactly `test/*.test.js`" depends on the new files being named `*.test.js` under `test/`, which §13.5 implies but does not say. **Fix (optional):** in §13.5 "Where", add "named `*.test.js`".
- **N-4. §8.2 (S:583): "does not deliberately write it to a log"** against §11 Security: "Test and review that the key is neither returned nor written by the app", and §15 X-5: "the fake key is never output". "Deliberately" is softer than the test §11 and §15 require. **Fix:** "never returns it in a response, and writes it to no output". This was my S5 delta N-1, left unapplied.
- **N-5. §17 Glossary.** Terms used across §13 to §16 are not defined:
  - **link store**: "the per-instance store of live links: token → note id, and note id → token (D-19, D-20)";
  - **assigned port**: "a digits-only port given to the run, below the ephemeral range (§13.5)";
  - **X-n**: "a §15.2 check beyond the §6 criteria".

  **Fix (optional):** add these three rows.

## 3. What I checked and what I did not

**Ran:**
- read-only `git -C /root/work/tsf-wt/records`: `cat-file`, `log 4624394..b66c62d`, `diff --stat`, the entries diff (empty), `show` of SPEC, TRACE, DECISIONS and ASSUMPTIONS into my scratchpad;
- `grep`/`sed` over them: the warning-line variants, backslash quotes, ports, leftover phrases, `B01–B18`, `0x21`, the TRACE count (69 rows) and the R-54/R-55 rows;
- a commit with a secret scan.

**Read in full:** §3; R-54 and R-55; D-11; the §14 row at S:840; §13.5's port lines; §15's X rows.

**Not re-read line by line:** sections already checked by their stages (§2, §4–§9, §10–§16), beyond the cross-section greps above.

**Not done:** no write to records, no fixes, no `gh`/push/fetch, no product code, no experiment (none was needed).
