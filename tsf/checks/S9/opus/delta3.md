# S9 delta 3: Astra's §15 mapping edit (Opus)

**What I read, read-only:** records HEAD `5f981bef5332a518fd123949f3b4a173fb078b7e` ("tsf S9: Astra's section 15 mapping edit; Opus's delta 2 (PASS)"). I diffed it against `9effdf4`.
- The SPEC diff has four hunks, all in §15.2.
- TRACE and the entries are unchanged in that range (diff empty).

## 1. Items

| Item | Verdict | The new text |
|---|---|---|
| My **M-1**: R-11.2 | **PASS** | Row "R-11.1, R-11.2, R-12.1, R-13.1": "wrong key on missing id => 401". That matches R-11.2. |
| My **M-1**: R-35.4, R-35.5 | **PASS** | Row "R-35.1, R-35.2, R-35.3, R-35.4, R-35.5": "Use a controlled token with a letter; percent-encode that letter (`%41` for `A`) and check 200 with the note; `/share/T/` likewise gives 200 with the note (D-6)". That matches R-35.4 and R-35.5. |
| My **S-1**: R-71.1 by N | **PASS** | Row "R-71.1, R-71.2, R-71.3": "**N:** send GET `/share/x/y` with JSON body `{` using `node:http` or `node:net` (fetch refuses a GET body); assert 404, all three D-13 headers, no stack line or file path. **I:** PUT `/share/T` … over 102,400 bytes returns 404 with all three headers, not 413; control POST `/notes` with JSON `{` returns 400 (D-23)". That matches R-71.1 to R-71.3. `fetch` does accept a body on PUT and POST, so I is right for .2 and .3. |
| Astra's own MUST: explicit R-70 ids | **PASS** | The row is now "R-70.1, R-70.2" (it was "R-70"), with the same assertion: 201 and 200, each with `no-store`. |
| My coverage script, rerun | **PASS** | **[ran]** `python3 -I` over SPEC at HEAD, counting **only explicit ids and `R-a.b–R-a.c` ranges** in §15 (stricter than before: no whole-requirement row expansion): "107 criteria in §6; missing from §15: []". |
| Nothing else moved | **PASS** | `diff` of SPEC with §15 removed (at `9effdf4` against HEAD): identical. Inside §15, the four hunks are the new coverage sentence and the R-11, R-35, R-70 and R-71 rows. |

## 2. Defects

**MUST FIX:** none.

**SHOULD FIX:** none.

**NOTE.**
- **N-1. §15.2's new opening sentence:** "Coverage check at records `9effdf4` plus this mapping edit: 107 … none missing (script run; …)". It is true today, but it is a process record inside the specification, tied to a commit id, and it goes stale with the next edit. **Fix (optional):** keep it in the check record, or reword it as a rule rather than a result: "Every Must and Should criterion id of §6 appears in this map, or in the review list below."

## 3. Checked / not checked

**Ran:**
- read-only `git -C records`: `log -1`, `log 9effdf4..HEAD`, `diff --stat`, the SPEC diff, the TRACE and entries diff (empty), `show HEAD:tsf/spec/SPEC.md` into my scratchpad;
- the coverage script;
- the outside-§15 `diff`;
- a commit with a secret scan.

**Not done:** no write to records, no fixes, no `gh`/push/fetch, no product code.
