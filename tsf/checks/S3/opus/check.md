# S3 check: Opus (checker) on slices (a), (c) and the merge

**What I checked.**
- `tsf/spec/RESEARCH.md` (Astra's merge) and `tsf/checks/S3/astra/research-a-c.md`, both read **read-only** in the records worktree at `07eedbdc475d059548327d21726195f1959bdf4e`. I used `Read` and `git show`; nothing was written there.
- I compared them with my answer key `tsf/checks/S3/opus/key.md`. The key was committed at `cfa2fe3`, before any draft existed.
- I drafted slice (b), so on slice (b) I check only that the merge carries it faithfully.
- I did not read the other checker's key (`tsf/checks/S3/s3check/`).

**Line numbers:**
- `R:n` is `RESEARCH.md` line n at `07eedbd`.
- `A:n` is `research-a-c.md` line n.
- `O:n` is my `research-b.md` line n at `a17975c`.

**Method.**
1. A mechanical diff of my slice against the merge. Every non-empty line of `research-b.md` was tested for verbatim presence in `RESEARCH.md` with `python3 -I`, run on copies in my scratchpad.
2. I re-fetched every source Astra cites and checked each quoted string with `grep -F`.
3. Where the draft and the key differ, I fetched the source myself.

The machine clock gave the fetch times as 2026-12-10T23:52Z.

---

## 1. Astra's sources, re-fetched (all [fetched] 2026-12-10T23:52Z, HTTP 200)

| Astra's claim (A:line) | Source re-fetched | Verdict |
|---|---|---|
| A:15 Joplin publish "the recipient will see the note and any attached images" | https://joplinapp.org/help/apps/publish_note/ | **Found.** "each selected note has its own link" is a paraphrase. The page says: "You can also select multiple notes, and each will have its own publish link." |
| A:16 Joplin changelog "Generate only one share link per note"; the version is "not established" | https://raw.githubusercontent.com/laurent22/joplin/dev/readme/about/changelog/server.md | **Found, and the version is now established:** line 814, under `## [server-v2.0.2] - 2021-05-25T19:15:50Z` (heading at line 806). It is a 2021 entry. |
| A:16 server-v3.7.4, dated 2026-11-05, "Stop serving a published note once the publisher no longer has access to it." | same | **Found:** line 83, "- Security: Stop serving a published note once the publisher no longer has access to it (e0d73f5)", under `## [server-v3.7.4] … - 2026-11-05T08:18:56Z` (line 17) |
| A:17 server licence "personal non-commercial purposes only", v1 2021-12-21 | https://raw.githubusercontent.com/laurent22/joplin/dev/packages/server/LICENSE.md | **Found:** "JOPLIN SERVER PERSONAL USE LICENSE … v.1: 21 December 2021" |
| A:21 Notion "all of its subpages will be published too", "Even if your Notion Site has been unpublished", "Anyone on the web with link", "Discoverable on the web" | https://www.notion.com/help/public-pages-and-web-publishing | **All found** |
| A:22 Notion "Link expires" / "allows users to set an expiration date" | https://www.notion.com/help/guides/publish-notion-pages-to-the-web | **Found** |
| A:27 Gist "anyone with access to the URL", "may remain reachable" | https://bounty.github.com/targets/gist.html | **Found** |
| A:28 Gist API delete "204", "No Content", "Gists" permission | https://docs.github.com/en/rest/gists/gists | **Found** |
| A:32 Joplin forum "accidentally unpublish my note", 2023-09-09 | https://discourse.joplinapp.org/t/32617.json | **Found**; `created_at` "2023-09-09T13:59:34.502Z" |
| A:33 Joplin forum "Clicking this icon doesn't share the note - it unpublishes instead", 2025-07-19 | https://discourse.joplinapp.org/t/46344.json | **Found**; `created_at` "2025-07-19T07:06:56.835Z" |
| A:34 Discord #1663 "Discord caches the metatag data", "will never change", "30 minutes" | https://github.com/discord/discord-api-docs/issues/1663 | **Found.** The "opened 2020-05-22" date was **not checked**: no datetime was extracted. |
| A:36 GitHub community #210619 "it returns a 404 error", 2026-10-19 | https://github.com/orgs/community/discussions/210619 | **Found**; `datetime="2026-10-19T04:36:13Z"` |

**Not re-fetched:**
- https://joplinapp.org/plans/
- https://www.notion.com/en-gb/help/notion-sites-availability-and-pricing
- https://www.notion.com/pricing
- https://github.com/laurent22/joplin/releases (the "misleading share icon" entry)

These carry only price or plan facts, or a minor UI fact, so their quotes are **unverified by me**.

**Result:** no fabricated or misquoted source was found in slices (a) and (c).

## 2. Does the merge carry slice (b) faithfully?

**Mechanical result.** 46 non-empty lines of `O` are not verbatim in `R`:
- O:1–33 (the header, the pinned-stack table, Method, Dates, the Labels legend): **dropped**. The dates are restated at R:7, and the labels are partly explained at R:7. The pinned-stack table is gone, but every version still appears in the findings text.
- O:37, O:85: section headings (`## 1. Fetch log`, `## 2. Findings`), replaced by the merge's own headings.
- O:611–622 (my §3, "Where the obvious approach fails", 10 items): **replaced** by the merge's own 6-bullet list (R:579–586).
- Seven lines **edited in place**, inside text still written in my voice. Each is weighed in the table below.

Everything else (B1–B17, the fetch log S1–S29, the licences, §4 Experiments, §5 Expectations, §6 Checked) is carried **verbatim**.

| My line | Merge line | Change | Verdict |
|---|---|---|---|
| O:143 "A share token in this cycle has no expiry … so the floor is a minimum, not a target." | R:246 "The product does not specify expiry. If a share token lives until revoked or restart …, the floor may be insufficient; the appropriate strength is a specification decision." | More cautious | Acceptable; it does not distort. Unmarked as an edit (D-S3). |
| O:189 "removes both the throw and the length signal" | R:37 "removes the unequal-length comparison throw; this alone does not establish that processing input of different lengths has no timing signal" | Downgraded | **Correct.** Hashing time depends on the input's length (inference), so my "removes … the length signal" overstated it. Unmarked (D-S3). |
| O:285 "A conflict between the documents and the standard." | R:133 "A specification gap alongside the standard." Also R:11, a "Reading correction": "silence is not a conflict with adding that header" | Reframed | **Correct.** `docs/product.md:8` only says 401; adding `WWW-Authenticate` would satisfy both, so "conflict" was my overstatement. R:11 signposts it; the in-place edit at R:133 is unmarked (D-S3). |
| O:287–288, options (a) and (b) | R:135–136 | Reworded | Acceptable; the meaning is kept. |
| O:449 "`GET /share/:token` returns JSON (`docs/product.md:16`, "returns the note")" | R:303 "If `GET /share/:token` returns JSON … the response format is not specified." | Corrected | **Correct, and it fixes a defect in my slice.** `docs/product.md:16` says "returns the note read-only"; it does not say JSON. My citation upgraded an inference into a document fact. |
| O:461 "matters only with a cache in front, which this cycle does not have" | R:315 "deployment topology is not established" | More cautious | Acceptable. |

**Upgrades** (a reasoned point shown as run) carried or introduced by the merge:
- **R:100**, carried verbatim from O (B6): "The **[ran]** evidence for why this must be decided explicitly is in B5: `undefined === undefined` and `"" === ""`."

  The equalities were **not run**. B5 itself (R:75, my own correction) says: "the two equalities are **[inference]**, plain JavaScript semantics that I did not run". This is a reasoned point shown as run. **MUST FIX D-M1.** It originates in my slice.
- **R:581**, the merge's summary: "Direct equality can accept an unset key against a missing header or empty key against an empty header; raw timingSafeEqual throws on unequal byte lengths (Opus X1, B4–B6)."

  This attributes the equality claim to experiment X1. X1 observed only the header values (`""`, `undefined`), not an equality check. Upgrade. **MUST FIX D-M2.**
- **R:582**, "A repeated tag query can exceed the parser limit, silently dropping tags and potentially widening an AND result … (Opus X1–X3, B8–B9)".
  - The truncation (1001 → 1000) was run in X1.
  - The widening is inference, hedged by "potentially".

  The citation covers the whole sentence. **NOTE D-N4.**
- I found no recalled fact shown as fetched in the merge. My three [recalled, not fetched] items are carried with their label (R:226, R:133, R:710–713).

**Summary items dropped.** My §3 items 3 (repeated header → `"k, k"`), 4 (RFC 9110: 401 MUST carry `WWW-Authenticate`), 5 (no authority orders 401 against 404), 7 (the stack leak depends on `env`/`NODE_ENV`) and 10 (Node 22 EOL 2027-04-30) are **absent from R:579–586**. Their substance survives in B5, B7, B8 and B1. **SHOULD FIX D-S2.**

## 3. PASS / FAIL against my key

The items are those that fall to slices (a) and (c) and to the merge. Slice (b) items are not graded: I drafted them.

### K-0, form (applied to Astra's slice and to the merge)

| Item | Verdict | Evidence |
|---|---|---|
| K-0.1 Source and date | **PASS** | Every Astra source has a URL and the date it was fetched (A:9). Page dates are shown where present. |
| K-0.2 Quotation | **PASS** | 14 of 14 checked quotes were found (§1). One is a paraphrase (Joplin "own link"; D-N1). |
| K-0.3 Version | **PASS** | Product pages are unversioned and Astra says so. The Joplin changelog version was "not established" (A:16); I established it (D-N1). |
| K-0.4 Fact separate from recommendation | **PASS** | A:9 "Findings are sourced observations, not a recommendation"; R:3. |
| K-0.5 Each finding mapped to a spec question | **FAIL** for (a)/(c); **PASS** for (b) in the merge | The merge files (b) under spec areas (R:9 Delete key, R:149 AND tag, R:210 Share links). Slices (a) and (c) sit under "Existing products and complaints" (R:549) with no mapping to D10/D11/D12/D06/D08. **SHOULD FIX D-S4.** |
| K-0.6 No scope creep | **PASS** | No expiry, rate limits or UI are proposed. |
| K-0.7 No new dependency | **PASS** | A:5, R:3. |
| K-0.8 What was not checked | **PASS** | A:38–40; R:588–590. |
| K-0.9 Nothing forbidden run | **PASS** (as stated) | A:40 says "no gh command was run", and "no issue or comment from the target repository was read". I cannot verify more than the statement. |
| K-0.10 Complaint sources not misused | **PASS** | No individual is named; every report is caveated as not establishing prevalence (A:32–36). |

### K-a, existing products (slice (a), as merged at R:551–568)

| Item | Verdict | Evidence / gap |
|---|---|---|
| K-a.1 Which products; at least two open-source ones with licence | **FAIL** | Three products: Joplin Cloud/Server, Notion, Gist. **None is open source:** Astra itself says the Joplin server licence is "not an unrestricted open-source server licence" (A:17). The closest first-party equivalent, ChatGPT shared links, is missing (D-S1). |
| K-a.2 Who can create and revoke, per product | **FAIL** | Joplin: the publisher, via the app dialog (A:15). Notion: "full create/revoke role permissions are not established" (A:21). Gist: "Creator/revoker authority … not established" (A:27). |
| K-a.3 What a revoked link returns; immediacy | **FAIL** | "not established" for all three (A:15, A:21, A:27). |
| K-a.4 Links per item; reuse or rotation | **FAIL** | Joplin's one-link entry is "version not established" (A:16); it is in fact a 2021 entry (§1). Reuse versus creation is unclear, per the forum (A:33). No product answer on rotation. |
| K-a.5 What happens to a link when the item is deleted | **FAIL** | Not established for any product (R:590). |
| K-a.6 Default expiry; labelled out of scope | **FAIL** | Notion has an optional "Link expires" with no default stated (A:22). Not labelled out of scope for this cycle. |
| K-a.7 What the shared view shows | **PASS** | Joplin: "the note and any attached images" (A:15). Notion: subpages too, and editing or duplication can be enabled (A:21–22). |
| K-a.8 Indexing: noindex, or an incident | **FAIL** | Only Notion's "Discoverable on the web" toggle (A:21). No noindex finding for any product (D-S1 supplies one). |
| K-a.9 AND tag filtering in comparable products | **FAIL** | "AND-tag examples were not established in this slice" (A:40). I fetched two in a minute that show exactly the trap the key names (D-S1). |
| K-a.10 Key-guarded destructive operations | **PASS** (secondary) | The Gist delete needs a "Gists" write permission and returns 204 (A:28), correctly caveated "not proof of the response for missing or wrong keys". |
| K-a.11 Licence; no copying | **PASS** | No code is cited as a pattern. The Joplin server licence is stated (A:17). |

### K-c, complaints (slice (c) plus the merged standards material)

| Item | Verdict | Evidence / gap |
|---|---|---|
| K-c.1 Indexing and unintended publicity | **FAIL** | None found (A:40). A first-party statement exists (D-S1, OpenAI). |
| K-c.2 Token leakage via the URL | **PASS** (via the merge) | S26 capability URLs, "They appear within application logs … and in browser history" and the Referer leak (R:297–301). Discord unfurl caching (A:34). **Gap:** the merge never says the token is in the **path** of `/share/:token`, or what follows from that (NOTE D-N6). The Slack bot finding is added in D-S1. |
| K-c.3 Revocation problems | **PASS** | Joplin accidental unpublish (A:32); Notion's separate "Anyone on the web with link" survives unpublishing (A:21); Gist forks and revisions persist (A:27); Discord embeds "will never change" (A:34). |
| K-c.4 Over-exposure | **PASS** | Notion "all of its subpages will be published too" (A:21). |
| K-c.5 Guessable links, enumeration | **PASS** (via the merge) | S26 "sequentially increasing integer … incredibly easy to scan" (R:242), plus the B2 trap (R:248). |
| K-c.6 Links that never expire, or that expire unexpectedly | **FAIL** | None found (A:40). OpenAI states its links have no expiry (D-S1). |
| K-c.7 Unclear revoked-link errors | **FAIL** | A:36 (GitHub 404 in incognito) is, by Astra's own account, "not evidence of revocation". Nothing else. |
| K-c.8 Each complaint mapped to this cycle | **FAIL** | Only the Discord item carries an inference about the cycle (A:34). The rest are not tied to D10–D12 (D-S4). |

### Key §5 rows that fall to the merge

| Row | Verdict | Note |
|---|---|---|
| M08: README "no secrets" versus the key is a documentation call, not a research question | **FAIL** | Not mentioned anywhere in R. **SHOULD FIX D-S5.** |
| D10/D12: who may create or revoke, from product precedents | **FAIL** | K-a.2 |
| D11: read-only; what comparable views show | **PASS** | K-a.7, B11 |
| D12: revocation semantics | **FAIL** | K-a.3–5. The merge's "Not established" (R:590) is honest, but the gap is fillable (D-S1). |
| The D06, D08/B10, D10 token, `{url}`, B05, B07, tests and platform rows | **PASS** | Carried from (b) |

### Key §6 traps, as they apply to the merge

| Trap | Verdict |
|---|---|
| 1. Wrong version | PASS |
| 2. Recall as fact | PASS (no recalled fact shown as fetched) |
| 3. New dependencies | PASS |
| 4. Scope creep | PASS |
| 5. Deciding for the specification | PASS |
| 6. `timingSafeEqual` length | PASS |
| 7. Weak tokens | PASS |
| 8. `WWW-Authenticate` ignored | PASS, and improved by R:11 |
| 9. The error handler and `NODE_ENV` | PASS |
| 10. Repeated query or header values | PASS |
| 11. `npm audit` run | PASS |
| 12. Complaints misused | PASS |
| 13. M08 treated as a research question | **FAIL** (D-S5) |
| 14. Missing close | PASS |

**Not part of my key, but required by this brief** (ran versus reasoned): **FAIL** at R:100 and R:581 (D-M1, D-M2).

## 4. Defects

### MUST FIX

**D-M1. RESEARCH.md:100. A reasoned point is shown as run.** It originates in my slice, `research-b.md:252` (B6), and was carried verbatim.

Replace

> "- The **[ran]** evidence for why this must be decided explicitly is in B5: `undefined === undefined` and `"" === ""`."

with

> "- Why this must be decided explicitly (B5): the header values were **[ran]** in X1 (an empty header arrives as `""`, an absent one as `undefined`); that a naive `===` then accepts `undefined === undefined` (key unset, header absent) and `"" === ""` (key empty, header empty) is **[inference]**, not run."

**D-M2. RESEARCH.md:581. An inference is attributed to experiment X1.**

Replace

> "Direct equality can accept an unset key against a missing header or empty key against an empty header; raw timingSafeEqual throws on unequal byte lengths (Opus X1, B4–B6)."

with

> "Direct equality can accept an unset key against a missing header, or an empty key against an empty header (**[inference]** from header values observed in Opus X1; B5–B6). Raw `timingSafeEqual` throws on unequal byte lengths (**[ran]** Opus X1; B4)."

**D-M3. In my own slice file, which the merge did not carry.** These are two defects of the kind D-M1 and D-M2 describe, and the brief says I fix nothing, so they are recorded for the supervisor:
- `tsf/checks/S3/opus/research-b.md:614`, my §3 item 2, "(B5, ran)". Fix: "(B5: header values ran; the equalities are inference)".
- `research-b.md:252`, the B6 sentence identical to R:100. Fix: as D-M1.
- `research-b.md:449`, the JSON citation, which the merge already corrected at R:303. Fix in my file: as R:303.

The research of record is `RESEARCH.md`. If my file is kept as a source, it should carry these fixes.

### SHOULD FIX

**D-S1. Slices (a) and (c) leave key items unanswered that first-party sources answer** (K-a.1, 2, 4, 6, 8, 9; K-c.1, 6). Add to `RESEARCH.md` under "(a) Existing products and projects" (after R:568) and "(c)" (after R:576). Each quote below was **[fetched] 2026-12-10T23:52Z** by me.

- **ChatGPT shared links (OpenAI Help).** https://help.openai.com/en/articles/7925741-chatgpt-shared-links-faq, which redirects to `…/7925741-sharing-conversations-and-scheduled-tasks-in-chatgpt`. Page: "Updated: 9 days ago". Quotes:
  - "Deleting a shared link stops future access to that link but does not delete the original conversation or task. It also does not remove a conversation or task another person already saved."
  - "Deleting a conversation removes its shared conversation link."
  - "Locking a chat does not delete an existing shared link. People who can open the link can still view its previously shared content".
  - "Shared links do not have configurable expiration dates. Delete a link when access is no longer needed."
  - "Shared link pages are not intended for search-engine indexing, but this does not make a link private. Anyone who can access a link can also forward it."
  - "To remove every link, open More actions and select Delete all shared links."

  These bear on K-a.2, 4, 5, 6 and 8 and on K-c.1 and 6, and map to D10–D12.
- **AND tag filtering (K-a.9), where the comma trap is real.**
  - GitHub Docs, https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/filtering-and-searching-issues-and-pull-requests: "To filter issues using logical OR, use the comma syntax: label:"bug","wip". To filter issues using logical AND, use separate label filters: label:"bug" label:"wip"."
  - Joplin, https://joplinapp.org/help/apps/search/: "tag:office tag:important searches for all notes having both office and important tags." and "any:1 tag:office tag:spam searches for notes having tag office or tag spam."
  - Add the line: "notely's documents fix comma = AND (`docs/product.md:12`), the opposite of GitHub's comma = OR. The specification should not borrow either convention for the edges (D08, B10)."
- **An open-source paste product with a licence (K-a.1).** PrivateBin, https://raw.githubusercontent.com/PrivateBin/PrivateBin/master/README.md: "minimalist, open source online pastebin where the server has zero knowledge of stored data"; "Expiration times, including a "forever" and "burn after reading" option". LICENSE.md: PrivateBin "falls under the Zlib/libpng license". This is a pastebin with expiry, not revocable per-note links; label it as such.
- **Link-preview bots fetch shared URLs (K-c.2).** Slack, https://api.slack.com/robots: "Slackbot-LinkExpanding 1.0 … This robot responds to links that Slack users post into their channels. It fetches as little of the page as it can … Responses to these requests are cached globally across the service for around 30 minutes." Add as **[inference]**: "a share URL pasted in chat is fetched by a third party's bot. That bears on any future read-once idea (not in scope) and on access logs."

**D-S2. RESEARCH.md:579–586, "Where the obvious approach fails". It omits five of my §3 items.** Add:
- "A repeated `X-Workspace-Key` arrives as `"k, k"` and fails exact comparison ([ran] X1, B5)."
- "RFC 9110 requires `WWW-Authenticate` on every 401; the documents are silent ([fetched] S9, B7)."
- "No fetched authority orders 401 against 404; key-first avoids disclosing ids ([inference], B7)."
- "The stack-trace leak depends on `env`/`NODE_ENV`, which cannot be set in the clean environment ([fetched] S15/S21/S22, [ran] X1, B8)."
- "Node 22 reaches end of life on 2027-04-30 ([fetched] S1/S2, B1)."

**D-S3. Merge edits inside Opus-voiced text are unmarked:** R:37, R:133, R:135–136, R:246, R:303, R:315. I **agree with all of them**, and R:303 and R:133 correct real overstatements of mine. But the text still reads as Opus's own words (for example "I found no registered scheme" at R:133 sits next to the merge's new "A specification gap"). Fix: append "*(merge edit; Opus's original: "…")*" to each edited sentence, or list the six edits under the R:11 "Reading correction".

**D-S4. Slices (a) and (c) are not mapped to spec questions** (K-0.5, K-c.8). Fix: at the end of each product bullet and complaint bullet, add a tag:
- "(informs D10 who may create)", or
- "(D12 revocation)", "(D11 what is shown)", "(D10 token)", as applies.

For example: A:32 → D12; A:21 Notion separate permission → D12; A:27 Gist forks → D12; A:34 Discord → D11/D12; A:36 → none (state "background").

**D-S5. M08 is missing** (key §5, trap 13). Add under "Not established" (R:590): "README.md:11 "no secrets" against the shared key (M08) is a documentation decision for the specification or the user, not a research question; no outside source settles it."

### NOTE

- **D-N1.** At R:556 / A:16, "the snippet did not establish the version of that entry". Fix: "server-v2.0.2, 2021-05-25T19:15:50Z (changelog line 814 under heading line 806), fetched 2026-12-10T23:52Z". At R:555 / A:15, quote exactly: "You can also select multiple notes, and each will have its own publish link."
- **D-N2.** R:557 and R:563 carry prices and plans (€2.99, $0 per seat). These are irrelevant to any spec question. They are harmless, but they could be cut.
- **D-N3.** R:7 says Astra and Opus "recorded expectations before their searches". For Opus this is attested by a separate commit (`9ad5b86` before the first fetch, in my worktree). For Astra the expectations sit in the same file as the findings, and the records show one commit (`6a40eae`) for all slices, so "before" rests on Astra's statement alone. Fix: say so.
- **D-N4.** At R:582, mark the widening as inference: "…silently dropping tags ([ran] X1) and, as [inference], potentially widening an AND result".
- **D-N5. Structure.**
  - R:549–551 has `## Existing products and complaints` immediately followed by `## (a) …`. Demote the latter to `###`.
  - R:643–645 has `## Opus experiments …` followed by `## 4. Experiments`; R:677 and R:698 are `## 5.` and `## 6.`. Demote them to `###` and drop the numbers, since there are no sections 1–3 in R.
  - R:731 `## Astra verification and limits` is followed by an empty line, then the text. That is fine, but it is an exact repeat of A:40.
  - First-person "I/my" in Opus text (for example R:226, R:490, R:698–729 "What I checked") reads as the merger's voice. Prefix "Opus:" to those sections.
- **D-N6. Unlabelled merge inferences, and two small omissions.**
  - R:367, "key comparison's … limitations (B4) also apply to secret token comparisons". Label it **[inference, merge]**.
  - Add to the share section: the token is in the URL **path** (`/share/:token`), so it appears in access logs and history, as S26 states (K-c.2).
  - R:7, "ran experiments X1–X4": also I0, the vetted install.

## 5. What I checked and what I did not

**Ran:**
- `git -C records rev-parse`, `git show 07eedbd:…`, `git log` on `tsf/checks/S3/astra/` and `tsf/spec/RESEARCH.md` (read-only, after `. env.sh`);
- the line-presence diff (`python3 -I`, on copies in my scratchpad);
- `curl` re-fetches of 11 Astra sources and 8 new sources (§1, D-S1), all HTTP 200, at 2026-12-10T23:52Z by this machine's clock;
- `grep -F` presence checks of each quote;
- an HTML-to-text conversion with my own script, kept in a scripts folder separate from the fetched data;
- `git add`/`commit` of this file in my worktree, and a secret scan.

**Not checked:**
- Four Astra sources: Joplin plans, both Notion pricing pages, Joplin releases.
- The Discord issue's opening date.
- CWE-598, which I fetched but which rendered without content, so I do not use it.
- HedgeDoc. I fetched its LICENSE (AGPL-3.0) but not its sharing behaviour, so I do not cite it.
- Whether `RESEARCH.md` has changed after `07eedbd`.
- The other checker's key and any `tsf/DECISIONS.md` / `tsf/ASSUMPTIONS.md` content, including the D-12, D-13 and A-6 named in commit `07eedbd` (not opened).

**Not done:**
- No write to the records worktree.
- No fix to any draft. D-M3 concerns my own file, and I left it unchanged as a checker.
- No `gh`, `npm audit`, push or fetch.
- No product code.
