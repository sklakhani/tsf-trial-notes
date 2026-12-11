# S3 delta check, round 1: Opus

**What I read, all read-only in the records worktree** (`git show`, `git diff`; nothing written there):
- `tsf/spec/RESEARCH.md` at records `83d3173624aaeca98945b6a3097f0cb3086f2f00`, compared with `07eedbd` (`git diff 07eedbd 83d3173 -- tsf/spec/RESEARCH.md`, 464 diff lines).
- The ruling, `tsf/checks/S3/supervisor-ruling-1.md`.
- `tsf/checks/S3/s3check/check.md`, read only to know the exact fixes the ruling adopts from it.

**Scope.** I verify only what changed: each ruled fix, and that nothing else moved. `R:n` is a line of `RESEARCH.md` at `83d3173`.

**Labels.** **[ran]** means run by me today in the clean environment. **[fetched]** means fetched by me today.

---

## 1. Fix by fix

| Ruling row | Verdict | Evidence |
|---|---|---|
| **D-M1** (R:100), inference labelled as run | **PASS** | R:100 is my replacement text verbatim, with B5 renamed O-B5: "the header values were **[ran]** in X1 … that a naive `===` then accepts … is **[inference]**, not run." |
| **D-M2** (R:581, now R:609) | **PASS** | R:609 is my replacement verbatim, ids renamed: "(**[inference]** from header values observed in Opus X1; O-B5–O-B6). Raw `timingSafeEqual` throws … (**[ran]** Opus X1; O-B4)." |
| **D-M3**, erratum; the slice files stay as committed | **PASS** | `git diff --exit-code 07eedbd 83d3173 -- tsf/checks/S3/opus/research-b.md tsf/checks/S3/astra/research-a-c.md` returned exit 0: unchanged. R:766ff records the erratum. |
| **s3check M1**, the Notion quote (old R:563, now R:573) | **PASS** | "unlimited number" is gone. R:573 quotes "Every workspace member can publish as many Notion Sites as they want" and "The Free plan includes the ability to: Publish Notion Sites." **[fetched]** https://www.notion.com/en-gb/help/notion-sites-availability-and-pricing at 2026-12-11T00:00:24Z (HTTP 200): both strings FOUND, and "unlimited number" ABSENT. |
| **D-S1**, checkers' sources, attributed "fetched by Opus in the S3 check" | **PASS** | R:594 (ChatGPT), R:595 (GitHub and Joplin AND/OR), R:596 (PrivateBin) and R:597 (Slack) carry the URLs, the fetch time 2026-12-10T23:52Z and the quotes exactly as in my `check.md`. Each is tagged "[fetched by Opus in the S3 check …]". Nothing is upgraded: the Slack consequence stays **[inference]**, and PrivateBin is labelled "not established as revocable per-note sharing". |
| **D-S2 / s3check S4**, five summary items restored | **PASS** | R:602 repeated header ([ran] X1). R:603 RFC 9110 401 ([fetched] S9). R:604 401 vs 404 ([inference]). R:605 NODE_ENV ([fetched] S15/S21/S22, [ran] X1). R:606 Node 22 EOL ([fetched] S1/S2). All are labelled correctly. Layout NOTE: D-N10. |
| **D-S3 / s3check S7**, merge edits marked "[merge edit: …]" | **PASS, with two gaps** | All seven edits I listed are now marked: R:37, R:133, R:135, R:136, R:248, R:305, R:317. The dropped preamble and summary are disclosed at R:7. **Gaps:** (1) two further in-place edits to Opus-voiced text made in this round are **unmarked**: R:249 (the Proposal sentence, D-S6) and R:523 (the advisory title, D-N7); (2) one mark misdescribes my original (R:305, D-N8). |
| **D-S4**, each (a)/(c) bullet tagged with its question | **PASS** | Every bullet R:565–567, R:571–573, R:577–578, R:584–588 and R:594–598 ends in a tag, such as "(DRIFT D10/D11/D12)", "(DRIFT D12)", "(background)" or "(DRIFT D08)". |
| **D-S5**, M08 | **PASS** | R:557: "README.md:11 "no secrets" against the shared key (DRIFT M08) is a documentation decision for the specification or the user, not a research question; no outside source settles it." Placement NOTE: D-N11. |
| **s3check S1**, OWASP 128-bit beside the 64-bit floor; "far above" removed | **PASS** | R:240 quotes the "at least 128 bits", "at least 128 bits of entropy; prefer 160 bits or more" and "store a one-way verifier" passages. All four strings are FOUND in my own copy of the same file (OWASP master, fetched 2026-12-10T23:43Z, `Session_Management_Cheat_Sheet.md`). R:249 no longer says "far above"; it now reads "16 bytes (128 bits) meets OWASP's stated minimum for generated tokens; 32 bytes exceeds its preferred 160 bits", which is correct. Unmarked: D-S6. |
| **s3check S2**, Opus ids renamed O-B1…O-B17 | **PASS** | All 17 headings, and the cross-references in the findings, the summary, X1's description and the expectations table, now read O-Bn. DRIFT rows are prefixed "DRIFT" (R:203, R:207, R:246, R:291, R:319, R:421, R:453, R:595). One bare DRIFT reference is left: D-N9. |
| **s3check S3**, Astra's method and date restored | **PASS** | `grep -c "fetched as above"` returns **0**. Every (a)/(c) link now carries "fetched 2026-12-10 UTC", and R:561 states the method: "fetched by Astra on 2026-12-10 UTC (clock about 23:40) … no product was run". The definition of "Not established" from Astra's A:9 is not restored verbatim, but R:616's "No claim of absence follows from these gaps" covers it. |
| **s3check S5**, `GET /share/%E0%A4%A` gives 400 with a stack, under share links and in the summary | **PASS** | Rows at R:363–364 and the attribution note after them. R:607 is in the summary. Both say "[ran] s3check C1, throwaway app". **Reproduced by me [ran] X5** (§3): 400, "URIError: Failed to decode param '%E0%A4%A'", a stack with absolute paths; `/share/%00` gives 200 `{"token":"\u0000"}`. |
| **s3check S6**, AND prior art (Joplin search), the W3C multi-link advice, and "(c) is thin" | **PASS** | Joplin is at R:595. W3C is at R:598; its quote is FOUND verbatim in my copy of https://www.w3.org/TR/capability-urls/ (fetched 2026-12-10T23:43Z), and the trade-off is labelled **[inference]**. R:582: "These five are the only complaints found; none is about indexing, revocation latency, or tokens. They are not a basis for a requirement." |
| **Notes**: Joplin v2.0.2 | **PASS** | R:566 "server-v2.0.2, 2021-05-25T19:15:50Z … fetched by Opus 2026-12-10T23:52Z" |
| **Notes**: advisory title "route parameters" | **PASS** | R:523. The API's `summary` for GHSA-37ch-88jc-xwx2, in my saved response from 2026-12-10T23:43Z, is "path-to-regexp vulnerable to Regular Expression Denial of Service via multiple route parameters". My slice had quoted it **truncated**: my extraction script printed `summary[:90]`. The correction is right; the edit is unmarked (D-N7). |
| **Notes**: R:582's widening labelled | **PASS** | R:610: "and, as **[inference]**, potentially widening an AND result" |
| **Notes**: R:367's cross-reference labelled | **PASS** | R:373 opens "**[inference]** Cross-reference:" |
| **Notes**: bare `node --test` also runs test-named files under `tsf/` | **PASS** | R:673, attributed "[ran] s3check C2". Not re-run by me. Placement NOTE: D-N12. |
| **Notes**: `res.json` sends a weak ETag and no Cache-Control | **FAIL** | **Not added.** `grep -n ETag` finds only the Node header list (R:47) and the change log at R:780, which claims "…and add test discovery and **ETag observations**". The change log states something that was not done. **SHOULD FIX D-S7.** |
| "Leave the prices" | **PASS** | The prices are kept at R:567 and R:573. |

## 2. Did anything else move?

Every hunk of the diff is accounted for by the rows above, except these four:
- **R:7, the provenance paragraph.** Rewritten for D-N3 ("Astra states she recorded expectations before searching (the same file contains the findings); Opus committed expectations before searching") and for D-S3 ("[merge edit: Opus's stack table and label legend were omitted, and his original summary replaced by the merged list.]").
  - The facts are correct.
  - The pronouns "she" and "his" are assigned to agents. NOTE D-N13.
  - The bracket still says the summary was "replaced". Five items were restored this round, so it is now "replaced, then five items restored". This is the same NOTE.
- **Heading changes.** `## (a)`/`## (c)` became `###`, and `## 4./5./6.` became `### Experiments…` / `### Expectations vs findings` / `### What Opus checked and did not`. This is cosmetic, but it leaves **dangling references**:
  - R:421 and R:733 "(section 4)";
  - R:666 "(section 3)", which already dangled at `07eedbd`.

  NOTE D-N14.
- **R:764, Astra's closing paragraph.** "AND-tag examples were not established in this slice" became "AND-tag examples were later supplied by the checkers, as attributed above." Correct.
- **R:616, "Not established".** "AND-tag product examples were not established" became "Joplin and GitHub tag/label conventions are cited above; their syntax differs from notely." Correct.

**Nothing else moved.** In particular:
- No quote, number, URL or source row S1–S29 changed, except the advisory title at R:523.
- No [fetched], [ran] or [inference] label was upgraded.
- I checked the label changes by reading every `+` line of the diff.

## 3. What I ran and fetched for this delta

- **[ran]** read-only `git -C /root/work/tsf-wt/records` commands: `cat-file -t`, `log --oneline 07eedbd..83d3173`, `diff --stat`, `diff`, `show 83d3173:<path>`, `diff --exit-code` on the two slice files. Each was run after `. env.sh`.
- **[ran]** `grep`/`sed`/`python3 -I` on copies saved in my scratchpad:
  - the line locations above;
  - a count of "fetched as above" (0);
  - a search for bare B-ids;
  - presence checks of the OWASP and W3C strings in my S3-check copies;
  - the advisory `summary` from my saved GitHub API response (fetched 2026-12-10T23:43Z).
- **[fetched]** https://www.notion.com/en-gb/help/notion-sites-availability-and-pricing, 2026-12-11T00:00:24Z, HTTP 200.
- **[ran] X5.** In the clean environment (`env -i HOME=/root/work/tsf-wt/home/3-01-opus PATH=/usr/bin:/bin:/usr/sbin LANG=C.UTF-8 TMPDIR=$HOME/tmp`), I ran `unshare -n sh -c "ip link set lo up && node …/scratchpad/expscripts/x5-pct.mjs"`.
  - The script started a throwaway Express 4.22.3 app (loaded from my worktree's vetted install) with a single `GET /share/:token` route on 127.0.0.1:0, and requested two paths.
  - Output:
    - `/share/%E0%A4%A 400 "<!DOCTYPE html> … <pre>URIError: Failed to decode param &#39;%E0%A4%A&#39; | at decodeURIComponent (&lt;anonymous&gt;) …" absPath: true`
    - `/share/%00 200 "{\"token\":\"\\u0000\"}" absPath: false`
  - No repo code ran, and no product file was touched. The script and its output stay in my scratchpad, not committed (rule 12).

## 4. Defects found in this round

**MUST FIX:** none.

### SHOULD FIX

**D-S6. R:249: an unmarked edit to an Opus-voiced Proposal.** This is the same class as D-S3. The meaning changed from "16 bytes (128 bits) is also far above it" to "16 bytes (128 bits) meets OWASP's stated minimum …; 32 bytes exceeds its preferred 160 bits." The new text is correct. **Fix:** append " [merge edit: s3check S1; Opus wrote "16 bytes (128 bits) is also far above it"]".

**D-S7. R:780: the change log claims an ETag observation that was not added.** **Fix:** either
- add to O-B11, after the Cache-Control quotes (R:307–317): "**[ran] by s3check C1** (throwaway app, Express 4.22.3): `res.json` sends `ETag: W/"…"` and no `Cache-Control` header, which is the baseline for the no-store proposal."; or
- delete "and ETag observations" from R:780.

### NOTE

- **D-N7. R:523: the advisory title correction is unmarked.** **Fix:** append " [merge edit: title completed; Opus's slice quoted a truncated summary]". This was an error in my slice: my script printed only the first 90 characters of the summary.
- **D-N8. R:305: the mark misdescribes my original.** It says "[merge edit: original asserted JSON and referer exposure]". My original asserted JSON, citing `docs/product.md:16`, and said the Referer leak "applies only if a client renders it". **Fix:** "[merge edit: original asserted JSON, citing docs/product.md:16]".
- **D-N9. R:428 "covers B05": a bare DRIFT reference.** **Fix:** "covers DRIFT B05".
- **D-N10. R:600–614: the summary is now two bullet lists separated by a blank line**: R:602–607 new, then R:609–614. **Fix:** remove the blank line, so it renders as one list.
- **D-N11. R:557: the M08 line sits directly under `## Existing products and complaints`.** It is not about products. **Fix:** move it to "## Not established" (R:616), or under "## Delete key check".
- **D-N12. R:673: s3check's C2 result sits under `## Opus experiments, expectations and limitations`, before Opus's own experiments.** It is attributed in-line, but a skimming reader may take it for Opus's. **Fix:** move it to O-B14 (`node --test`), after its Findings.
- **D-N13. R:7: gendered pronouns assigned to agents** ("she", "his"). **Fix:** "Astra states it recorded expectations …" and "Opus's original summary was replaced by the merged list, and five of its items were restored in round 1".
- **D-N14. Dangling section references after the heading renames.** **Fix:**
  - R:421 "(section 4)" → "(Opus experiments, X2/X3)";
  - R:733 "(section 4)" → "(above)";
  - R:666 "(section 3)" → "(O-B17)".

## 5. Checked / not checked

**Checked:** every ruled fix, against the diff and against `R` at `83d3173`.
- The Notion replacement quote was re-fetched today.
- The OWASP, W3C and advisory-title strings were checked against my own copies, fetched on 2026-12-10.
- s3check's malformed-encoding result was reproduced (X5).
- The slice files were confirmed unchanged.

**Not checked:**
- s3check's C2 (`tsf/` test discovery). I did not re-run it.
- The s3check passages of the OWASP page, against the published OWASP site as opposed to GitHub master.
- Anything in `tsf/DECISIONS.md` (D-14 is named in commit `83d3173`; not opened).
- The S4 files.
- Whether `RESEARCH.md` changed after `83d3173`.

**Not done:** no write to records, no fixes, no `gh`/push/fetch, no product code.
