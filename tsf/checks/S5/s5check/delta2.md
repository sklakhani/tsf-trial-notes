# S5 delta check 2 (s5check): the supervisor's citation edits for S-1 and S-2

Change checked: records `6b788df` to `80d5563`, `tsf/spec/SPEC.md` (read only in `/root/work/tsf-wt/records`), and `tsf/checks/S5/supervisor-edit-2.md`. The edits were made by the supervisor, not the drafter, and I did not make them.

**Verdict: PASS. Both items are closed and nothing else moved. No MUST FIX, no SHOULD FIX. Three NOTE.**

## How I checked

- **Ran:** a word-level diff of `6b788df` to `80d5563` for the whole of `SPEC.md` (`git diff --word-diff`), and a checksum comparison of sections 7 to 9 at `e6eb30a` (the text I verified in delta round 1), `6b788df` and `80d5563`. Sections 7 to 9 at `e6eb30a` and `6b788df` are byte-identical (same md5), so what I passed in round 1 is the text these edits start from. `80d5563` differs from it only where listed below. The commit touches `SPEC.md` (3 lines changed in 4 places), Opus's `delta.md` and the supervisor's note; no other spec file.
- **Read:** the edited lines whole; the one line of `tsf/checks/S5/opus/delta.md` that holds X8 (line 24, and the log line at 78), to see that the new citation says what X8 found. I did not read the rest of Opus's delta.
- **Not verified:** that Opus's X8 happened as it says (I did not rerun it); the product itself (never started by me).

## S-1: the user's-document cites in the 7.2 table: PASS

| Row | Before | After |
|---|---|---|
| list / filter | `(A-3, user's call not yet reviewed; D-9)` | `(`docs/product.md:7, 12`; A-3, user's call not yet reviewed; D-9)` |
| `DELETE /notes/:id` | `(D-1, D-2, D-16)` | `(`docs/product.md:8`; D-1, D-2, D-16)` |

`docs/product.md:7` is "`GET /notes` lists all notes", `:12` is the every-tag match, `:8` is the delete key rule. The lines are right, and the wording follows my fix exactly. Nothing else in either cell changed.

## S-2: the citation in 8.2, "kept by A-3", the bound in the `text` row: PASS

1. **The finding id is gone.** `grep` for "s5check F-7" in sections 7 to 9 at `80d5563`: no hit. The 8.2 sentence now reads: "A malformed JSON body can contribute a fragment of its input to the 400 page and standard error through the parser error (DRIFT B04; observed by s5check, `tsf/checks/S5/s5check/key.md` E2, run outside the product, and by Opus's X8 in `tsf/checks/S5/opus/delta.md`; reasoned from `express/lib/application.js:647` for the product)."
   - `key.md` E2 exists and says what is claimed: Node 22's `JSON.parse` message quotes the start of the input (run, plain Node, outside the product).
   - Opus's X8 (line 24 of its `delta.md`) says it ran a throwaway Express 4.22.3 app with `express.json()`: a malformed body gave 400, the page held `SyntaxError: Unexpected token 'S', "{"text": SECRETFRAG}" is not valid JSON` and standard error held the same line. That is the page and standard-error part that my E2 did not show. Together the two cover the sentence. The label **[Reasoned, not run in this product]** is kept, and it is still true: neither run was of the product, and the sentence says so.
2. **"This is today's behaviour, kept by A-3."** Added right after the citation, as asked.
3. **The bound in the `text` row.** Now: "…(`src/server.js:10–14`; DRIFT B02); a JSON body over 102,400 bytes is refused with 413 (RESEARCH O-B10)". RESEARCH O-B10 (ran): 102,400 bytes gave 200, 102,401 gave 413. The sentence says "a JSON body", which is exact (the limit is on the whole body, not on the text alone), and it matches 7.3.

## Did anything else move? No.

The word diff has exactly four changed places in `SPEC.md`: the list row, the delete row, the `text` row, and the 8.2 bullet. Within the 8.2 bullet, only the parenthesis after "DRIFT B04" changed and the sentence "This is today's behaviour, kept by A-3." was added; the rest of the bullet is word for word the same. Sections 1 to 6 and 10 to 17 are unchanged by this commit.

## New defects

### NOTE

- **N-1.** 8.2 says "observed by s5check… E2". E2 observed the parser's message in plain Node, not the 400 page or standard error; the page and standard-error observation is X8's. The sentence names both together and the claim it supports ("can contribute a fragment… to the 400 page and standard error") is true as a pair. No change needed.
- **N-2.** X8 also found that the fragment appears for some parse errors (an unexpected token) and not for others (an unterminated string gave no fragment). "Can contribute" is exact for that, so the supervisor's decision to decline Opus's optional wording is fine.
- **N-3.** The spec now cites two files under `tsf/checks/` by path (`s5check/key.md`, `opus/delta.md`). That is the same way D-16 cites my key, so it is consistent. If the records ever drop check files from the tree, these two cites go stale; nothing to do now.

## Checked and not checked

Checked: the two edits and the whole diff of the commit; the equality of sections 7 to 9 at `e6eb30a` and `6b788df`; the cites to `docs/product.md:7, 8, 12`, RESEARCH O-B10 and `key.md` E2; the one X8 line. Not checked: Opus's X8 itself; anything outside sections 7 to 9 beyond the diff; the product.
