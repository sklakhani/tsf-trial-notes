# S1 delta check 3 — "What this run is for", revised (Opus)

Run 1, stage S1, checker. Written 2026-12-10. Line numbers `:n` refer to `tsf/spec/DRIFT.md` at records `995f6eb0241bc6438b81f8d8a2cbc7c29d59afcf`.

**Scope.**
- `git diff 961ea06 995f6eb -- tsf/spec/DRIFT.md` has a single hunk, `@@ -4,24 +4,27 @@`. Nothing outside the section changed **[ran]**.
- The product-only diff `6483897..995f6eb` exited 0 **[ran]**.
- `tsf/ASSUMPTIONS.md` is unchanged since `961ea06` **[ran]**.
- I read nothing under `tsf/checks/` but my own files.
- I ran no probe. The one fact on offer, stack frames in the 500 body, I had already observed in S1: `probe500.mjs` printed `TypeError: tags.map is not a function | … at file:///root/work/tsf-wt/w/1-01-opus/src/server.js:14:51`, and the body contained `/node_modules/express` paths (my audit, §0) **[ran, S1]**.

## Verdict per Y item

| Item | Line | Result | Evidence |
|---|---|---|---|
| Y-1 both halves of the commit message | `:11` | PASS | My sentence is inserted verbatim. "It tells us the gaps are known, not which way the user wants them closed now." is added, which is a fair reading of C02. |
| Y-2 reason for the open findings | `:23` | PASS | "because the documents leave each one open (B14 beyond DELETE, B05 entirely, …) or contradict each other (M08), and each lies on a security, keys or personal-data path". |
| Y-3 B05 qualifier and scope | `:25` | PASS | "a `tags` value that is a string or `null`", plus "observed with `NODE_ENV` unset, as the factory runs it; production mode was not checked". "Stack frames … in the response body" is true. My S1 `probe500.mjs` saw them too, so the evidence is not only s1check's (Z-3). |
| Y-4 "each gap" | `:14` | PASS | "The direction in which the two drifts and F3 would close is stated by `README.md:3`". |
| Y-6 source of the default reading | `:9` | PASS on form; content **not checked** | Now cited to "TSF 0.6.1, section 5, "What this run is for"". I do not hold the TSF instructions. The wording is not in quotation marks, so the brief's "quote of its conditions given" is a paraphrase, not a quote (Z-2). |
| Y-7 option 1 test consequence | `:16` | PASS | "The test at `test/notes.test.js:41–50`, which expects a delete without a key to succeed, changes with it (D06)." |

**6 of 6 PASS** (Y-6 on form only).

## Other changed lines

| Line | Change | Result |
|---|---|---|
| `:7` | provenance line | PASS. The section cites rows and adds interpretation, not observations. |
| `:11` | "may be intentional" | PASS. Compatible with D06 and D08 ("names the drift deliberate"; "documents OR"). |
| `:17` | option 2 "No code changes." | PASS |
| `:27` | edges of D06, D08, D10–D12 | PASS on the facts. Each edge is listed as unspecified in its row: D06 `:58` "Server behavior when key configuration is absent, comparison method"; D08 `:61` "case/whitespace/empty/repeated parameters are unspecified"; D10 `:63` "Who can create it, token generation/lifetime". See Z-4 for the lead sentence. |

## New defects

**MUST FIX:** none.

**SHOULD FIX**

- **Z-1. Two records give the factory's default reading in different words.**
  - DRIFT.md `:9` gives it as "*close the difference between what the documents describe and what the code does, and build what the documents list as not yet built.*". That wording points in neither direction.
  - `tsf/ASSUMPTIONS.md:13`, unchanged, gives it as "make the code do what `docs/` says, and build what `docs/` lists as not yet built". That wording points to the code changing.
  - Both claim to state the same instruction, so at most one is the instruction's wording.
  - **Exact fix:** make `ASSUMPTIONS.md:13` and DRIFT.md `:9` give the identical text of TSF section 5, in quotation marks, in both places.

**NOTE**

- **Z-2.** `:9` presents the "must not carry on" conditions as a paraphrase. If it is meant as a quote, put the instruction's words in quotation marks. Otherwise it is fine as it stands.
- **Z-3.** `:25` credits the body observation to s1check alone. Opus's S1 `probe500.mjs` observed it first (DRIFT B05 `:80`, "Opus's probe500.mjs script").
  - **Exact fix:** "observed by Opus (probe500.mjs, S1) and s1check (`tsf/checks/S1/s1check/delta2.md`, section 4)".
- **Z-4.** In `:23`, "each lies on a security, keys or personal-data path" now also covers D08's edges. D08 itself says that tag filtering "is not described as access control". The claim is loose for D08.
  - **Exact fix:** add "(D08's only on note visibility)" after "personal-data path".

## Checked and not checked

**Checked:** `:1–28` of DRIFT.md at `995f6eb` against the rows below it, `ASSUMPTIONS.md` and my S1 probe output [read/ran].

**Not checked:** the TSF instructions (not held), and `tsf/checks/S1/s1check/delta2.md` (barred).
