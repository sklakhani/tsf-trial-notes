# S3 delta check, round 2 (the last) — s3check

Compares `tsf/spec/RESEARCH.md` at records `7f521ad` with `83d3173` (`git diff 83d3173 7f521ad -- tsf/spec/RESEARCH.md`: 26 lines added/changed, 17 removed in that file) against `tsf/checks/S3/supervisor-ruling-2.md`. Read-only in the records worktree. Fixes nothing.

**Ran / fetched / reasoned.** *Ran:* the diff; grep of the new file for `section <n>`, gendered pronouns, "as above", bare `D06`/`B05`, `[merge edit` (11 marks now); `git diff --quiet 83d3173 7f521ad` on the three slice files (exit 0, unchanged); reading `tsf/DECISIONS.md` D-11 in the records worktree. *Not fetched:* no outside page this round, because no quote, number or URL changed; the one new factual sentence (ETag) is s3check's own C1 result from check.md, which I ran (throwaway Express 4.22.3 app: `res.json` → weak `ETag`, `Cache-Control` null). *Reasoned:* line-number mapping of the ruling (see item 3c).

## 1. Verdict

All items applied correctly. **No MUST FIX, no SHOULD FIX.** Two NOTEs. Nothing outside the ruling moved: every hunk of the diff is accounted for in section 2.

## 2. PASS / FAIL per ruling item

| # | Ruling item | Verdict | Evidence at 7f521ad |
|---|---|---|---|
| 1 | ETag: one [ran] sentence in O-B11, attributed to s3check | **PASS** | New paragraph after the 404-cache inference, before "`X-Powered-By` (DRIFT B13)": "**[ran] by s3check C1** (throwaway app, Express 4.22.3): `res.json` sends `ETag: W/"…"` and no `Cache-Control` header, which is the baseline for the no-store proposal." Matches my C1 output. The round-1 change list ("…and ETag observations") is now true. |
| 2 | "far above" edit marked | **PASS** | O-B2 proposal bullet ends "[merge edit: s3check S1; Opus wrote “16 bytes (128 bits) is also far above it”.]". Opus's slice (`research-b.md`) reads "16 bytes (128 bits) is also far above it." — quoted correctly. |
| 3a | Merge the two adjacent "obvious approach fails" lists | **PASS** | The blank line between the "Invalid percent-encoding…" bullet and "Direct equality can accept…" is deleted; one list of 12 bullets. |
| 3b | Mark the unmarked ruled edits | **PASS** | O-B6 last bullet now ends "[merge edit: split run/inference]"; the advisory-table row for GHSA-37ch now carries "[merge edit: title completed; Opus’s slice quoted a truncated summary]" (true: the slice has "…multiple route param"). The third edit, the O-B2 wording, is item 2. |
| 3c | The ruling's line references R:100, R:123, R:517, R:523 | **PASS (reasoned)** | At 83d3173 R:100 is the O-B6 bullet and R:523 is the GHSA row; R:123 and R:517 are blank lines in that file, so those two numbers come from the other numbering (my check.md used 123 and 517 for the O-B2 bullet and the GHSA title in the 07eedbd file). Three distinct edits were ruled and all three are marked; I found no fourth unmarked edit. |
| 3d | Reword the R:305 mark (Opus D-N8) | **PASS** | O-B11 JSON inference now "[merge edit: original asserted JSON, citing docs/product.md:16]". Opus's original sentence: "`GET /share/:token` returns JSON (`docs/product.md:16`, "returns the note")…" — the new mark is accurate. |
| 3e | Gist API bullet tagged DRIFT D06 | **PASS** | Last Gist bullet ends "(DRIFT D06; context)". The security-scope bullet keeps "(DRIFT D10/D11/D12)". |
| 3f | M08 line moved to "Not established", "settled in the entries" | **PASS** | Removed from the head of "Existing products and complaints"; now the first paragraph of "## Not established": "…It is settled in the entries (D-11)." D-11 (DECISIONS.md:152) is exactly this: README.md:11 "no secrets" vs the key (DRIFT M08), "Chosen: change both as written". See N1. |
| 3g | "DRIFT B05", "DRIFT D06" in full; dangling "(section 3)" and "(section 4)" | **PASS** | "reopens DRIFT D06"; "covers DRIFT B05"; O-B8 "(section 4)" → "(Opus experiments, X2/X3)"; O-B17 reference "(section 3)" → "(O-B17)" (the right target: that is the "no new dependency" finding); the checked-list "experiments X1–X4 (section 4)" → "(above)". `grep` for `section <n>` now finds only two quoted RFC/doc texts and "specification section 1" (a real reference). |
| 3h | Neutral wording, no gendered pronouns | **PASS** | "Astra states that expectations were recorded before searching"; "Opus’s original summary was replaced…". grep for she/he/his/her returns nothing in the file. The mark also gained "with five items restored in round 1", which is true. |
| 3i | Correct "These five are the only complaints found" | **PASS** | Now "These five items are the only material found: three are user reports, one is a provider warning, and one is background. None is about indexing, revocation latency, or tokens. They are not a basis for a requirement." Consistent with the bullets (forum ×2 and Discord are user reports; Gist security scope is the provider warning; #210619 is "(background)"). |
| 3j | Move s3check's C2 to O-B14 | **PASS** | The paragraph is removed from the head of "Opus experiments, expectations and limitations" and placed in O-B14 after the "helpers placed there run as tests too" bullet; text unchanged ("[ran] s3check C2: bare `node --test` also discovers test-named files under `tsf/` …"). Matches my C2 run. |
| 4 | "Changes in round 2" list; change nothing else | **PASS** | Five bullets at the end; each corresponds to hunks above. The slice files are byte-identical between the commits. No quote, URL, table value, source-log row or [ran] result changed except as ruled. |

## 3. New defects

### NOTE

**N1. "settled in the entries (D-11)" is a decision, not yet a review** — `RESEARCH.md`, "Not established", first paragraph. D-11 reads "Chosen: change both as written … Whose call: supervisor … Reviewed: not yet". The sentence is true as "decided"; if a reader takes "settled" as "reviewed", it overstates. Optional wording: "It is decided in the entries (D-11)."
**N2. Three text edits inside Opus-voiced lines carry no "[merge edit]" tag** — the O-B8 "(Opus experiments, X2/X3)" and O-B17 "(O-B17)" reference repairs and the "(above)" edit in the Opus checked-list. They are reference repairs listed in "Changes in round 2" ("repair section links"), not content changes; tag them only if the supervisor wants zero untagged edits.

## 4. What this check does not cover

Only what changed in round 2. I did not re-verify any outside quote (none changed), did not rerun any experiment beyond relying on my own C1/C2 for the two attributed sentences, and did not read Opus's delta checks.
