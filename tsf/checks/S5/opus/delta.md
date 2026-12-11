# S5 delta check, round 1: Opus

**What I read, read-only in the records worktree:**
- `tsf/checks/S5/supervisor-ruling-1.md`;
- `tsf/checks/S5/astra/draft-note.md` (its "Fix round 1" section);
- `git diff a5b4eeb e6eb30a -- tsf/spec/SPEC.md`, §7–§9 only. I extracted §7–§9 at both commits and diffed them line by line.

**Scope.** Only what changed in §7–§9. `N:` cites the new text at `e6eb30a`.

**Outside §7–§9.** `SPEC.md` at `e6eb30a`, with §7–§9 removed, is **identical** to my S4 round 2 (`6b6cc42`) with §7–§9 removed (`diff` prints nothing). So the splice moved nothing else.

---

## 1. Ruling items

| # | Ruling item | Verdict | Evidence in the new §7–§9 |
|---|---|---|---|
| 1 | Limits: no lockout, rate limit, minimum key length or failure log; D-17; 102,400 → 413; one live link; D-16's 0x21–0x7E | **PASS** | §7.3, last bullet: "There is no lockout, rate limit, minimum key length or log of failed attempts. Key strength is operator guidance, not enforced beyond D-16 (D-17; section 16) … The JSON body limit is 102,400 bytes; the observed 102,401-byte body gives 413 (RESEARCH O-B10). One note has at most one live link (D-5)." §7.3, first bullet: "printable ASCII 0x21–0x7E (`!` through `~`), with spaces allowed only between characters". This matches D-16's "0x21–0x7E inside, spaces allowed only between". |
| 2 | A-2, A-3 and A-5 labelled unreviewed | **PASS** | A global line under §7: "Throughout §§7–9, A-2, A-3 and A-5 are the user's calls, not yet reviewed." It is also inline at §7.1, §7.2, the table cells, §8.1 and §9. |
| 3 | The key: the one secret; SHA-256 only; never returned or written | **PASS** (wording NOTE) | §8.2: "it is the product's one secret (D-11). The app compares it only through SHA-256 digests (D-2), never returns it in a response, and does not deliberately write it to a log." "Does not deliberately write" is softer than the ruling's "never … written" (N-1). |
| 4 | What the app records; no request log (observed, cited); no audit trail; ids | **PASS** | §8.1: "No note or link carries a created or updated timestamp, author, owner or share flag. Newest-first is insertion order (DRIFT D05 …)". §8.2: "The app writes no request log or audit trail. Its output is the listen line, the D-1/D-16 warning and unhandled error stacks (`src/server.js:41`; Express 4 `lib/application.js:647`, RESEARCH O-B8). No request logger writes a key or valid token". The id row: "IDs are not reused within a process. A failed POST that reaches `nextId++` before a tags error consumes an ID (DRIFT B05); a fresh app starts again at 1". **Source:** `src/server.js:14` evaluates `id: nextId++` before `tags.map(...)` in the same object literal, so a throw in `map` comes after the increment. DRIFT B05 says the same: "failed requests consumed IDs". |
| 5 | No list or revoke-all route; no way to ask whether a note is shared | **PASS** | §7.3, fourth bullet: "No route lists live links or revokes them all (D-7). `POST` creates a link when absent and `DELETE` revokes one, so there is no way to ask whether a note is shared without changing it. … restarting ends every link but also deletes every note". |
| 6 | Operator split from key holder; rows for start/restart, setting the key, boundary/HTTPS, rotation; no editing | **PASS** | The table now has separate "Key holder" and "Operator" columns, and rows for "Start, stop or restart; set `PORT` and `WORKSPACE_KEY`", "Establish boundary and HTTPS" and "Rotate key". "No role can edit a note: the input defines no update route (DRIFT B12; D-7)." |
| 7 | Malformed JSON, one sentence, marked reasoned | **PASS**, and now **confirmed by run** | §8.2: "**[Reasoned, not run in this product]** A malformed JSON body can contribute a fragment of its input to the 400 page and standard error". **[ran] X8**, my throwaway Express 4.22.3 app (`express.json()`, env unset, clean environment, `unshare -n`): <br>• body `{"text": SECRETFRAG}` → `400`. The page holds `SyntaxError: Unexpected token 'S', "{"text": SECRETFRAG}" is not valid JSON`, and **stderr holds the same line**. <br>• body `{"text": "SECRETFRAG-hello` (unterminated) → `400`, `SyntaxError: Unterminated string in JSON at position 26`, **no fragment**. <br>So "can" is exact: it depends on the kind of error. The draft's label stays correct for the product, which I did not run (N-2). |
| 8 | Deletion model in one place | **PASS** (NOTE) | New §8.4: by id with the key; the link goes too; "no bulk delete, find/delete-by-person or export route"; only a restart removes everything; personal-data duties "the user's question for §16". "One server process only" and "no backup or export" are in §8.3, not §8.4, so it is in two adjacent places, not one (N-3). |
| 9 | HEAD and OPTIONS; trailing slash | **PASS** | §7.2: "`HEAD /share/<token>` answers as GET without a body; `OPTIONS /share/<token>` answers 200 with `Allow: GET,HEAD`. Both carry D-13's headers, set before routing for every method under `/share/` (D-13, as ruled)." This matches my X7 run and D-13. On the trailing slash, the draft cites **RESEARCH O-B13**, while the ruling wrote O-B12. **O-B13 is right**: O-B13 is the routing table (`/share/abc/` → 200, token `abc`); O-B12 is the `{url}` origin. |
| 10 | Cite D-5, not a records commit | **PASS** | `grep -c 7c3a775` on the new §7–§9 returns 0. The token row and §7.3 say "(D-5)". |
| 11 | Matters recorded for §16 | **PASS** | §8.4: "**For §16:** the operator must decide how the key reaches people who delete, choose a strong key as D-17 advises, consider personal-data duties, and be told that a restart-based deployment empties the store". |

## 2. My S5 items (check `772d1e4`)

| Item | Verdict | Where |
|---|---|---|
| S-1 A-2/A-3 unreviewed | **PASS** | ruling 2 |
| S-2 Absent limits; 102,400; one link; rate limit | **PASS** | ruling 1 |
| S-3 The key's status | **PASS** (N-1) | ruling 3 |
| S-4 No timestamps | **PASS** | ruling 4 |
| S-5 No request log, observed | **PASS** | ruling 4. "No request logger writes a key or valid token" is weaker than my proposed "the app itself never writes the key or a valid token", but it is true and cited. |
| S-6 No list or revoke-all | **PASS** | ruling 5 |
| N-1 A-4 vs D-5 | **PASS** | Fixed in the entries (A-4 narrowed at `fd37180`); the draft follows D-5. |
| N-2 Minimum key length | **PASS** | "no … minimum key length", D-17 |
| N-3 One process; no backup or export | **PASS** | §8.3 |
| N-4 No identity; personal duties | **PASS** | §8.1 "The app stores no caller identity or IP address as a note field"; §8.4 |
| N-5 Upgrade to §16 | **PASS** | §8.3 "The operator must be told before an upgrade that restarts the process (§16)" |
| N-6 HEAD/OPTIONS | **PASS** | ruling 9 |

## 3. Did anything else in §7–§9 move?

Every changed line in the §7–§9 diff maps to a ruling item:
- the new global line (2);
- §7.1's two inline labels (2);
- §7.2's labels (2), its rebuilt table (6), and the new paragraph (6, 9);
- §7.3: bullet 1 (1), bullet 3 (10), the new bullet 4 (5), bullet 5 (1, 4);
- §8.1: the intro (2), the id row (4), the token row (10), the new timestamp paragraph (4);
- §8.2: bullets 1 and 2 (3, 4, 7);
- §8.3 (8, N-5); the new §8.4 (8, 11);
- §9 (2).

**Nothing else moved.** §8.1's rows for `text`, `tags`, the association and the next id, §8.2 bullet 3, and §9 paragraph 2 are byte-identical.

## 4. Defects

**MUST FIX:** none.

**SHOULD FIX:** none.

**NOTE.**
- **N-1, §8.2 "does not deliberately write it to a log".** The ruling said "never … written". In this code, the key appears in no output path. The listen line, the warning and the error stacks never contain it, because the header value is not part of any error message the handlers raise. **Fix (optional):** "never returns it in a response, and writes it to no output".
- **N-2, §8.2 malformed JSON.** X8 shows the fragment appears for some parse errors and not for others. **Fix (optional):** after "can contribute a fragment of its input", add "(for some parse errors, for example an unexpected token; not, for example, for an unterminated string)". The [Reasoned, not run in this product] label stays.
- **N-3, §8.3/§8.4.** The deletion model spans §8.3 (one process, no backup or export) and §8.4 (bulk delete, export, by person). **Fix (optional):** move §8.3's sentence "One server process only … There is no backup or export." into §8.4.

## 5. Checked / not checked

**Ran:**
- read-only git on records: `cat-file`, `log 729bede..e6eb30a`, `show` of the ruling, the draft note and SPEC at `a5b4eeb` and `e6eb30a`, `diff --stat`;
- `sed`/`diff`/`grep` on the extracted §7–§9;
- `diff` of SPEC outside §7–§9 against my `6b6cc42`;
- **X8 a/b**: a throwaway Express 4.22.3 app with `express.json()` (clean environment, `env -i HOME=/root/work/tsf-wt/home/3-01-opus PATH=/usr/bin:/bin:/usr/sbin LANG=C.UTF-8 TMPDIR=$HOME/tmp`, `unshare -n sh -c "ip link set lo up && node …/expscripts/x8-badjson.mjs"`), two malformed bodies, with stdout and stderr captured. Not committed (rule 12).
- a commit with a secret scan.

**Not checked:** the product server itself (not run for X8); s5check's check, beyond the ruling's references.

**Not done:** no write to records, no fixes, no `gh`/push/fetch, no product code.
