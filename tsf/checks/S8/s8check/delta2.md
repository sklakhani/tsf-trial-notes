# S8 delta check, round 2 (s8check): the supervisor's wording edits

**Checked:** records HEAD `76d24da20b8a434ed3e28afa651b468be492c358`, SPEC §13.5 and §15, against `4624394` (the text my `delta.md` (90c0e84) judged), with `tsf/checks/S8/supervisor-edit-2.md`. Read only. Opus's N-1 to N-3 are known to me only as the supervisor's note names them; I did not read Opus's delta.

**Method [ran]:** I diffed the whole SPEC between `4624394` and `76d24da` line by line, then word by word for every changed line (a throwaway Python `difflib` script, outside the repo). The range has **eight hunks and no others**: one in §13.5 (line 772) and seven in §15 (lines 862, 907, 918, 922–926, 930, 934, 964). `git diff --stat` for the SPEC shows 24 lines changed (12 each way). There is no hunk in section 3 or elsewhere in this range. **Nothing else moved.**

**One more fact [ran]**, to test the claim that the supervisor's S-1 fix rests on: two test files `a.test.js` and `b.test.js`, each with two 400 ms tests, run by bare `node --test` in the clean environment inside `unshare -n`. The first test of each file started within 4 ms of the other (`a-1 start 26070`, `b-1 start 26066`): **files run in parallel**. Inside a file the second test started after the first ended (`a-1 end 26475`, `a-2 start 26478`): **tests in a file run one after another**. So "all startup tests in one file, run one after another" removes the collision.

## 1. The items

| Item | Verdict | Where, and what I saw |
|---|---|---|
| **My S-1** (fixed ports collide across parallel files) | **PASS** | §13.5 line 772: "They all live in one test file and run one after another, because `node --test` runs separate files in parallel processes (s8check, S8 delta): each child is killed in a `finally` and its `close` awaited before the next starts." §15.1 P (line 862): "all startup tests live in one test file and run one after another, each child killed in a `finally` and its `close` awaited (§13.5)". Same rule in both places. Verified by the run above |
| **My S-2** (D-16 row contradicted itself) | **PASS (met by Opus's N-2 as edited)** | X-2 (line 923): "accepts an inner space (`a b`); leading or trailing space, a character outside 0x21–0x7E other than a space between characters (for example a tab, or `é`), and an empty key are unusable." Read literally it is now consistent with D-16: a space is allowed only between characters, any other character outside 0x21–0x7E is unusable. Two small notes below (N-1) |
| **My S-3** (ids on the additional checks; every X-n in done item 1) | **PASS** | line 918 "each with an id that the test names carry"; rows X-1 to X-5 (lines 922–926); done item 1 (line 964): "Recorded test names contain every criterion ID mapped to a test in §15.2, and every X-n; an agent who did not write the tests checks and records the list against the map" |
| **My note: `GET /share/` carries the headers** (R-39.3) | **PASS** | line 907: "GET empty `/share/` and an extra segment => 404, both with the three headers (D-13: the path is under `/share/`)". Agrees with D-13 and with the x9 result for `/share/` (headers present) |
| **My note: "four path tests"** | **PASS, one note (N-2)** | line 930: "R-36.5 requires both source review and its path tests: `/share/T` and `/SHARE/T` carry the three headers; bare `/share` and `/SHARE` carry none." The count is gone |
| **My note: "supervisor-assigned free PORT"** | **PASS** | line 862: "with an assigned digits-only `PORT` (§13.5)"; "supervisor-assigned" and "free" removed |
| **Opus N-1** (15.3: use the assigned port; a failed bind stops the demonstration) | **PASS** | line 934: "Use the assigned port (section 13.5); if the server fails to bind, stop the demonstration and record it." The earlier "do not claim bind-close-use is race-free" sentence is gone, which is right: no probe is used now |
| **Opus N-2** (D-16 boundary row) | **PASS** | as S-2 above |
| **Opus N-3** (simultaneous create recorded under R-27) | **PASS** | X-3 (line 924): "…one identical URL, recorded in TRACE under R-27." |
| **The advisory sentence** (the supervisor's note: a read of a public database, not a change on GitHub; RULES §3 governs changes and git; "done item on the advisory says a re-check not made is listed as unverified") | **No change in §15 in this range; the sentence is as I last read it** | §15.5 item 5 (unchanged): "…subject to authorization; list any hits for a ruling and do not represent an unavailable check as passed (§11)". It says an unavailable check is not passed. It does not say, in those words, that "a re-check not made is listed as unverified" nor that done stands. The 15.4 row does say "if unavailable/not authorized, record unverified, do not silently pass" (unchanged). So the supervisor's description matches the 15.4 row, and item 5 is consistent with it. My earlier N-9 stays a note (N-3 below) |
| **Nothing else moved** | **PASS** | eight hunks, all listed above and all explained by the supervisor's note |

## 2. New defects

### MUST FIX

None.

### SHOULD FIX

None.

### NOTE

- **N-1. X-2 precision, optional.** Two edits from my round-1 S-2 text were not taken, and the note says S-2 "was already met": (a) the usable side lists only the inner space; `!` (0x21) and `~` (0x7E) are the two edges of the range, and a predicate with an off-by-one (`[\x21-\x7D]`) would pass every row as worded. (b) The delete check for an unusable key does not say which header is sent; a test that sends the key's own bad character may be unable to send it (`fetch` carries `é` as one latin1 byte, and a NUL or newline cannot be sent at all), so say "any header, for example `k`". Neither blocks; a builder can read X-2 correctly. If a round 3 is open, add "`!` and `~`" to the accepted list and "whatever header is sent" to the last sentence of the row.
- **N-2. R-36.5 sentence, optional.** The paragraph at line 930 names only two of the R-36.5 row's checks. The row (line 912) also lists `/sharex`, `GET /notes` and `POST /notes/1/share` as carrying none of the three. Say "its path tests (see its row)" so the paragraph and the row cannot drift.
- **N-3. Advisory step** (as in `delta.md` N-9): item 5 could end with "if it is not made, the record lists it as unverified and done stands". It is not a defect: 15.4 says it.
- **N-4. 13.5 now cites the checker by name** ("(s8check, S8 delta)") inside the specification text. Other sections cite agents' files, so it fits, but a frozen specification reads better with a file path (`tsf/checks/S8/s8check/delta.md`) than an agent name.

## 3. Verdict

**PASS.** S-1, S-2, S-3 and my three notes (R-39.3, "four path tests", "supervisor-assigned free PORT") are closed by the edits; Opus's N-1 to N-3 are applied as the supervisor's note says; nothing else in §13.5 or §15 moved. **No MUST FIX, no SHOULD FIX.** Four optional notes.

## 4. Not verified

I ran nothing against the product (it does not exist yet), no repo test, no demonstration. That tests in one file run one after another and files run in parallel I **ran** for this machine's Node (v22.24.0, 4 CPUs); I did not re-fetch Node's documentation. Whether the fixed range 4301–4309 is free in the run's namespace is the supervisor's statement in §13.5 and is reasoned. I did not compare sections other than §13.5 and §15 by reading, but the diff has no hunk outside them.
