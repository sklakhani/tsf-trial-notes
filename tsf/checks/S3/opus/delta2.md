# S3 delta check, round 2 (the last): Opus

**Read, read-only in the records worktree:**
- `tsf/checks/S3/supervisor-ruling-2.md`;
- `git -C /root/work/tsf-wt/records diff 83d3173 7f521ad -- tsf/spec/RESEARCH.md` (166 diff lines);
- `RESEARCH.md` at `7f521ad`;
- the line references in s3check's `delta.md`, used only to identify which edits the ruling names.

**Scope.** I verify only what changed. `R:n` is a line of `RESEARCH.md` at `7f521ad`.

---

## 1. Item by item

| Ruling item | Verdict | Evidence |
|---|---|---|
| **1. ETag sentence in O-B11, attributed to s3check** | **PASS** | R:319: "**[ran] by s3check C1** (throwaway app, Express 4.22.3): `res.json` sends `ETag: W/"…"` and no `Cache-Control` header, which is the baseline for the no-store proposal." It sits in O-B11 after the Cache-Control material. The "Changes in round 1" claim at R:780 is now true. **Reproduced by me [ran] X6:** a throwaway Express 4.22.3 app, `GET` on a route answering `res.json({a:1})`, gave `etag: W/"7-n4nHQM60bXQYySSnisV5QdXpZSA" \| cache-control: null`. The wording is my D-S7 sentence rather than s3check's. The fact and the attribution are the same, so it is not a defect. |
| **2. D-S6: mark the R:249 edit** | **PASS** | R:249 ends "[merge edit: s3check S1; Opus wrote "16 bytes (128 bits) is also far above it".]", my wording verbatim. |
| **3a. Merge the two summary lists** | **PASS** | R:602–613 is now one list. The blank line between "Invalid percent-encoding…" and "Direct equality…" is gone (diff hunk at old R:608). |
| **3b. Mark the three ruled edits and the title fix** | **PASS** | All three are marked: the run/inference split (R:100, "[merge edit: split run/inference]"); the OWASP wording (R:249, item 2); and the advisory title (R:527, "[merge edit: title completed; Opus's slice quoted a truncated summary]"), my D-N7 wording. The ruling's R:123 and R:517 are s3check's line numbers for the same edits. |
| **3c. Reword the R:305 mark** | **PASS** | It now reads "[merge edit: original asserted JSON, citing docs/product.md:16]", my D-N8 wording verbatim. |
| **3d. Tag the Gist API bullet DRIFT D06** | **PASS** | R:580 ends "(DRIFT D06; context)" |
| **3e. Move M08 to "Not established"; say it is settled in the entries** | **PASS** | It is removed from under "Existing products and complaints" (old R:557), and is now at R:619 under `## Not established`, ending "It is settled in the entries (D-11)." D-11 does settle it: its Why is "README.md:3 and DRIFT M08" (`tsf/DECISIONS.md`, D-11). |
| **3f. Write DRIFT B05 / DRIFT D06 in full; fix the dangling section references** | **PASS** | "reopens DRIFT D06" (R:97); "covers DRIFT B05" (R:430). "(section 4)" became "(Opus experiments, X2/X3)" (R:423) and "(above)" (R:734); "(section 3)" became "(O-B17)" (R:669). Leftover checks: `grep "(section [0-9])"` finds 0; a bare `B<n>` not prefixed "DRIFT" or "O-" finds 0. Bare D-rows only appear inside "DRIFT D10/D11/D12"-style tags, where the prefix covers them. |
| **3g. Neutral wording for agents** | **PASS** | R:7: "Astra states that expectations were recorded before searching", and "Opus's original summary was replaced by the merged list, with five items restored in round 1". This also applies my D-N13's second half. `grep -wE "she\|her\|he\|him\|his"` finds 0. |
| **3h. Correct "These five are the only complaints found"** | **PASS** | R:584: "These five items are the only material found: three are user reports, one is a provider warning, and one is background." That matches the bullets. The user reports are Joplin 32617, Joplin 46344 and Discord #1663. The provider warning is the Gist security scope. The background item is GitHub #210619, tagged "(background)". |
| **3i. Move s3check's C2 to O-B14** | **PASS** | It is removed from the head of "Opus experiments" (old R:673), and is now at R:486, at the end of O-B14 (which runs from R:457 to before O-B15 at R:488). The text is unchanged. |
| **4. Add "Changes in round 2"; change nothing else** | **PASS** | R:783–789 has five bullets, each matching a hunk. |

## 2. Did anything else move?

Every hunk of the diff maps to an item above:
- R:7 (3g);
- R:97 and R:100 (3f, 3b);
- R:249 (2);
- R:305 (3c);
- R:319 (1);
- R:423 and R:430 (3f);
- R:486, and the deletion at old R:673 (3i);
- R:527 (3b);
- the deletion at old R:557, and R:619 (3e);
- R:580 (3d);
- R:584 (3h);
- old R:608 blank line (3a);
- R:669 and R:734 (3f);
- R:783ff (4).

No quote, number, URL, source row or [fetched]/[ran]/[inference] label changed. The other files in this commit range are the two delta checks and the ruling; `RESEARCH.md` is the only research file that changed.

## 3. Defects

- **MUST FIX:** none.
- **SHOULD FIX:** none.
- **NOTE:** none. (Item 1's wording differs from s3check's suggested sentence; the fact is the same and I reproduced it, so I record no defect.)

## 4. Checked / not checked

**Ran:**
- read-only git on records: `cat-file`, `log 83d3173..7f521ad`, `show`, `diff`, `diff --stat`, all after `. env.sh`;
- `grep`/`awk`/`sed` on copies in my scratchpad: pronouns, bare ids, section references, "as above" (0), list layout;
- **X6**, in the clean environment (`env -i HOME=/root/work/tsf-wt/home/3-01-opus PATH=/usr/bin:/bin:/usr/sbin LANG=C.UTF-8 TMPDIR=$HOME/tmp`, `unshare -n sh -c "ip link set lo up && node …/expscripts/x6-etag.mjs"`). It loaded a throwaway Express 4.22.3 app from my worktree's vetted install, with one `res.json` route. Output as quoted in item 1. It is not committed (rule 12).

**Not checked:** anything outside `RESEARCH.md` in this range, beyond its file list. Whether `RESEARCH.md` changed after `7f521ad`.

**Not done:** no write to records; no fixes; no `gh`, push or fetch; no product code.
