# S8 answer key (s8check) — written before reading any draft of section 15

Worktree `/root/work/tsf-wt/w/3-12-s8check`, branch `tsf/w/3-12-s8check`, base `c65afa7`. I opened nothing under `tsf/checks/` (I did not list or read the old S0–S6 check folders) and no draft of section 15. Inputs read, whole: `tsf/RULES.md`, `tsf/spec/SPEC.md` (sections 1–17; 3, 13, 15 are placeholders), `tsf/spec/TRACE.md`, `tsf/DECISIONS.md`, `tsf/ASSUMPTIONS.md`, `src/server.js`, `test/notes.test.js`, `package.json`, `.github/workflows/ci.yml`, `docs/product.md`, `README.md`, and in `tsf/spec/RESEARCH.md` the parts O-B5, O-B13, O-B14 plus a grep of its headings (the rest not read in full).

**Ran / reasoned.** Every claim below is labelled **[ran]** (I ran it, in the RULES §5.2 clean environment, inside `unshare -n` with only loopback, in a throwaway folder in my scratchpad outside the repo, never committed; node v22.24.0, builtins only, no install, no repo code run) or **[reasoned]** (read from the files, not run). I ran no repo test, no `npm`, no `gh`. I ran five small facts, listed in section 7.

---

## 0. The shape I expect section 15 to have

1. **How checks run**: the exact vetted commands of RULES §5.1 (install outside the namespace; `node --test` and the server inside it), the clean environment of §5.2, from the worktree top, on the exact candidate commit. Bare `npm ci`, `npm audit` and the CI workflow are never run.
2. **A per-requirement table** for all 57 Must and Should requirements (TRACE: Must 20 + Should 37 [ran: grep of TRACE; 69 rows, Later 12]) with: check kind, what the test controls, and the criterion ids. Later (R-56 to R-67): **no check at all**; their criteria are illustrative (SPEC §6.6). A plan that lists a test for a Later requirement is wrong, and so is a plan that builds one.
3. **Outside services**: the honest answer is *none to fake* (SPEC §10; README:11). The only "fakes" are inside the process: the key (an environment value), a controlled random source, a forced error, a child process. A plan that invents a mock database, mock identity provider or mock mail service pads the section (RULES rule 13).
4. **What stays unverified** (section 5 of this key).
5. **The demonstration** (section 4) and **the definition of done** (section 6).
6. It must say, for every row, whether the check **runs here** or **is only reasoned/reviewed/done by a person**, and must not call a review a test.

---

## 1. Kinds of check I use, and the three seams the spec does not fix

| Code | Kind | Cost / limit |
|---|---|---|
| **A** | Test against the app started in-process: `makeApp().listen(0)`, `fetch` to `127.0.0.1`, as `test/notes.test.js:5-10` does | cheap; the default |
| **N** | Same server, but the request is written with `node:http` (header arrays) or `node:net` (raw bytes), because `fetch` cannot send it | needed for R-5 and R-69 |
| **C** | A child process running `node src/server.js` with a chosen environment, its stdout/stderr read | needed for the startup lines (R-10, R-68, R-69) and R-9; the only check that runs the real `if (process.argv[1]?.endsWith("server.js"))` block (`src/server.js:39`) |
| **M** | A or N with a controlled random source or a forced throw | needs a seam (below) |
| **R** | Code review by a reader who did not write the code, quoting file and line | not a test; never "passes", only "read, found as described" |
| **H** | A step a person does (the operator, or the user) | cannot be run here |
| **D** | A diff or grep over files (docs, test text, protected files) | mechanical, run by the checker |

**There is no unit-test target.** `src/server.js` exports only `makeApp()`; the spec names no helper function. So "unit test" in section 15 should mean a test of the app through its HTTP surface, unless the plan names a new exported helper (then say which, and whether that is allowed: it is a new export, not a new dependency). The D-16 key predicate and the token function can be tested only through HTTP or a child unless exported. I expect the plan to say this.

**Seam 1: where the key is read.** Every "Given a server started with `WORKSPACE_KEY=k`" (SPEC §6 "How criteria are written") needs a different key per test inside one test file. So the key must be read when `makeApp()` is called (or per request), not when the module is imported. If it is read at import time, the tests for unset/empty/other keys can only be written as child processes or with cache-busting dynamic imports. [reasoned] I expect the plan to say how the key is set and restored (`process.env` set before `makeApp()`, restored in `finally`), and that "unset" means `delete process.env.WORKSPACE_KEY`, not `= ""`. RULES §5.2 says the clean environment may hold `WORKSPACE_KEY=tsf-local-<name>` once the key exists, so a test that merely "does not set" the key would run with a key set. **Trap.**

**Seam 2: the random source.** R-28.1, R-31.1, R-32.2 and R-35.x need a controlled source. Two ways: (a) `t.mock.method(crypto, "randomBytes", ...)` on the default export, which works only if the code calls `crypto.randomBytes(...)` through the default import. **[ran]**: with `mock.method(crypto, "randomBytes")` on the default export, code that does `crypto.randomBytes()` through the default import saw the mock, but code that does `import { randomBytes } from "node:crypto"` did **not**, and neither did `import * as ns` (output `named: false default: true namespace: false`). (b) an optional argument to `makeApp`. SPEC R-31.2 already admits "if the random source cannot be injected" and falls back to review. The plan must say which, because it decides whether R-28, R-31, R-32.2 are tests or reviews.

**Seam 3: forcing an error.** R-38.1 (lookup throws), R-38.2 (creation throws), R-38.3 (revocation throws). Creation can be forced by a throwing `randomBytes` mock (if seam 2a). Lookup and revocation can be forced only if the store is reachable (an injected store object, or an option). Patching `Map.prototype.get` is **not acceptable**: Express and Node use it on every request [reasoned]. If no store seam exists, R-38.1 and R-38.3 are checked by review plus the pre-handler `URIError` path (R-37, which reaches the same error handler [reasoned]); the plan must say so rather than list a test it cannot write. R-37 itself needs no seam: `%E0%A4%A` is a real URIError raised before the handler (RESEARCH O-B13, ran by s3check on a throwaway app, **not** on the product).

---

## 2. Per-requirement expectations (Must and Should)

Pri: M = Must, S = Should. "Controls" = what the test must set or inject. All A/N/C rows assume the throwaway key and a fresh `makeApp()` per test.

### 6.1 Delete needs the key

| Req | Pri | Check | Controls / what to assert | Notes and traps |
|---|---|---|---|---|
| R-1 | M | A | key `k`; note 1 made by POST; DELETE with header `k`; `204`, `await r.text() === ""`; then `GET /notes` is `[]` | trivial. Green on the baseline too (it deletes with or without a key), so R-3 and R-4 are the red ones, not R-1 |
| R-2 | M | A + D | the test named `delete removes a note` exists, passes, sends the key, expects 204, then lists. D: `git diff 6483897 <cand> -- test/notes.test.js` shows the assertion `assert.equal(del.status, 204)` kept and a list check added | rule 14: nothing weakened. Check the test count is not lower than baseline 3 plus the new ones |
| R-3 | M | A | no header; 401; the note is still listed | red on baseline |
| R-4 | M | A (+ N if needed) | 4.1 wrong key of another length: **401 not 500** (this catches raw `timingSafeEqual`, which throws on unequal lengths, RESEARCH O-B4); 4.2 `SECRET` vs `secret`; 4.3 empty header: `fetch` does put an empty header on the wire **[ran]** (`X-Workspace-Key: `) | each case also checks the note still exists |
| R-5 | S | **N** | 5.1 two header lines `X-Workspace-Key: k`; 5.2 key `"k, k"` and two lines `k`; 5.3 control: key `"k, k"`, one line `k, k` gives 204 | **`fetch` cannot send two lines**: **[ran]** `Headers.append` twice gave one line `X-Workspace-Key: k, k`; `http.request` with `headers: {"X-Workspace-Key": ["k","k"]}` sent two lines. A test written with `fetch` would pass 5.1 for the wrong reason (it would send `k, k` and the key is `k`) and would make 5.2 impossible. Raw sockets must be closed (`socket.destroy()`), or `server.close()` (not awaited in `withServer`) leaves the file's process hanging |
| R-6 | M | **R**, with an optional A spy | Review checklist = the four numbered steps of R-6.1, in order, with line numbers; plus "no `===` / no `timingSafeEqual` on raw values". Optional: `t.mock.method(crypto, "timingSafeEqual")` to see it called once with two 32-byte buffers | **Timing safety cannot be tested** on this machine; I expect the plan to say "reviewed, not measured", and to repeat the spec's own limit (digest comparison only, RESEARCH O-B4). A spy couples the test to the implementation: acceptable only as a supplement |
| R-7 | M | A | key deleted from `process.env`; DELETE with **no header**; 401; note stays | the naive `undefined === undefined` fail-open is the thing this catches; a test that sends a header would miss it |
| R-8 | M | A | key `""`; DELETE with empty header; 401 | catches `"" === ""`. Also send it with no header |
| R-68 | M | **C** (+ A) | `WORKSPACE_KEY=" k"`: stderr holds the exact warning line; DELETE with `k`, with `  k`, with none: 401; `GET /notes` still returns the note | `fetch` and Node both trim the header (**[ran]**: `"  k  "` is sent as `k`), so the second request is really the same as the first. Fine, but say so. Boundaries the spec does not give: trailing space `"k "`, only spaces, a tab, a newline, `0x7F`, one-character `k`, interior space `"a b"` (usable), `!` and `~` (usable). The criteria give only `" k"` and `café`; the rest of D-16 is **R** of the predicate, with a table of cases the reviewer walks |
| R-69 | M | **C** + **N** | `WORKSPACE_KEY=café`; header must be raw bytes `63 61 66 C3 A9` (UTF-8) and `cafe` and none | `fetch` sends `é` as one latin1 byte `E9` **[ran]** (`X-Workspace-Key: caf\xE9`), which is not "UTF-8 bytes"; with `café` in the environment a latin1 client could in fact match, which is the case D-16 chose to refuse. A test through `fetch` is a different case; the plan should name both and raw-send the UTF-8 one with `node:net` |
| R-9 | M | **C** | `WORKSPACE_KEY` absent from the child's environment; `POST /notes` then `GET /notes`: `201`, `200`, body `[{"id":1,"text":"one","tags":[]}]` | the port problem below |
| R-10 | S | **C** | 10.1 key unset and key empty: stderr is exactly one line (the D-1 text); stdout `notely on :p`. 10.2 key `k`: stderr has no such line | "exactly one line" needs the process read to its end (SIGTERM, wait for `close`), not a timeout guess. Whether the warning belongs in `makeApp()` or in the listen block decides if every in-process test prints it; the criterion says "when it has started", so I expect the listen block. If it is in `makeApp()`, the whole suite writes the warning on stderr: noise, not failure |
| R-11 | M | A | key `k`, no note 999, no header: **401 not 404** | red on baseline (baseline gives 404) |
| R-12 | S | A | right key, no note 999: `404 {"error":"not found"}` | passes on the baseline too only if the key is ignored there: it is (baseline 404). Green-on-baseline test |
| R-13 | S | A | notes 1 to 7, `DELETE /notes/0x7` with the key: 204 and note 7 gone | the `Number()` reading |
| R-14 | S | A | 401 body deep-equals `{"error":"unauthorized"}` and the header equals `Workspace-Key realm="notely"`; run for no header **and** key-unset (14.2) | cheap to assert on **every** 401 in the suite through one helper; the criteria name only two |

### 6.2 Tag filter (all A; notes created in the order stated)

| Req | Pri | Check | Controls / assert | Notes |
|---|---|---|---|---|
| R-15 | M | A | the four notes of R-15.1; `?tags=a,b` gives ids `[4,2]` in order; `?tags=a` gives `[4,2,1]`; `?tags=a,z` gives `[]` | red on baseline (OR gives `[4,3,2,1]`). Assert the **id array**, not the length |
| R-16 | S | A | `?tags=` and no `tags` give `[2,1]` | green on baseline |
| R-17 | S | A | `?tags=A,B` gives `[4,2]` | |
| R-18 | S | A | `tags=a,%20b` gives only note 2 | the URL must carry `%20`; `fetch` keeps it |
| R-19 | S | A | `?tags=a,` gives only note 2 (the one with `""`) | |
| R-20 | S | A | `tags=a&tags=b` gives note 2; `tags=a,a` gives `[2,1]` | 20.2 kills an implementation that counts matches against `wanted.length` |

**Criterion gap I expect to be noticed, not fixed here:** a note stored as `["a","a"]` queried with `?tags=a,b` must **not** match under AND, but a count-based filter (`n.tags.filter(t => wanted.includes(t)).length === wanted.length`) would match it (R-44.1 shows duplicates are stored). No criterion covers it. A plan may add one extra test and mark it "beyond the criteria"; it must not claim the criteria prove it. [reasoned]

### 6.3 Share links

| Req | Pri | Check | Controls / assert | Notes and traps |
|---|---|---|---|---|
| R-21 | M | A | key `k` sent; `201`; `Object.keys(body)` is `["url"]`; url matches `^/share/[A-Za-z0-9_-]{43}$` | |
| R-22 | S | A | 22.1 to 22.4, with the key header absent, and with the key set and unset | 22.3/22.4 need the key deleted from the environment (seam 1) |
| R-23 | M | **R** (23.1) + A (23.2) | 23.1: reviewer reads the token line: `crypto.randomBytes(32)`, `base64url`, no id/counter/time. A may add a spy that `randomBytes` was called with `32`. 23.2: 100 notes, 100 distinct urls, all matching the regex | **23.2 does not prove unguessability** (the spec says so itself). The entropy of the OS source is not verifiable here. Do not describe 100 distinct values as evidence of randomness |
| R-24 | M | A | `GET u`: 200; `Object.keys(body).sort()` deep-equals `["id","tags","text"]`; values | exact key set: catches a stray field |
| R-25 | M | A | 43 other base64url characters; `404 {"error":"not found"}` | |
| R-26 | M | A | revoke 204; `GET u` 404 with the JSON body | |
| R-27 | S | A | second POST: **200** and body `{url: u}` | the first is 201 |
| R-28 | S | **M** | controlled source that does not return `u`'s bytes; new url differs; `GET u` still 404 | with the real random source this test passes by chance and proves nothing about "not remembered"; the controlled source makes the spec's sentence testable. The other half of D-5 ("revoked token removed, not remembered; could work again if re-drawn") is only **R** (no revoked-set in the store) unless the plan adds a test where the source returns `u`'s bytes again and the old url works: that would pin the D-5 choice as behaviour, which the criteria do not require. Either is defensible if stated |
| R-29 | S | A | two notes, two links; revoke 1; `u1` 404, `u2` 200 with note 2 | |
| R-30 | S | A | as above but deleting note 1 with the key | |
| R-31 | S | **M** (31.1) / **R** (31.2) | source returns the same 32 bytes for note 1, again for note 2, then other bytes; assert the second url differs and `GET /share/T` still shows note 1; also assert the source was called at least 3 times | needs seam 2. Without it, 31.2 review: "a drawn token already live is discarded and redrawn before it is stored" |
| R-32 | S | A (two instances) | 32.1: two `makeApp()` instances in one process; `u` from A gives 404 on B. 32.2: B's source differs; B's note gets id 1; `GET u` on B is 404 | **Trap:** this is a *proxy* for a restart. It passes only if the token map is per instance (inside `makeApp`), which is also what keeps tests from sharing state. A module-level map would fail 32.1. A true process restart (kill and start) is a C test and is not required; **reasoned**: a new process starts with an empty `Map` |
| R-33 | S | A | 33.1, 33.2, 33.3 | |
| R-34 | S | A | `0x7` gives 201 and a url that shows note 7; `abc` gives 404; `DELETE .../abc/share` gives 404 and the link still works | |
| R-35 | S | A | 35.1: build `T'` from `T` by changing the **last character**: the 43rd base64url character carries 4 data bits and 2 ignored bits, so a neighbour differing in the low bits decodes to the same bytes. **[ran]**: `T` = base64url of 32 × `0x41`, last char `E`, replaced by `F`: `Buffer.from(alias,"base64url").equals(Buffer.from(T,"base64url"))` is `true`, `alias !== T`. The test **must assert that precondition** (same bytes, different string) before sending the request, or it is vacuous. 35.2: flip a letter's case. 35.3: `GET /SHARE/T` is 200 | for 35.3 the test should also assert the three D-13 headers on that response (see R-36). A deterministic token (controlled source) removes the "token with at least one letter" assumption from 35.2 |
| R-36 | S | A (36.1–36.4) + **R** (36.5) | 36.1 to 36.4 as written; assert all three header values exactly. 36.3 is HEAD: `fetch` supports it; body empty. 36.4 OPTIONS: `Allow` equals `GET,HEAD` | the rule is "path under `/share/`, any method, any case of the prefix". Express routing ignores case (RESEARCH O-B13, **[ran]** by Opus: `/SHARE/abc` is 200) so a hand-written `req.path.startsWith("/share/")` check would send the headers on `/share/T` but **not** on `/SHARE/T`, and R-35.3 would pass without them. I expect the answer key's tests: also check `/SHARE/T`, `/share/T/` (trailing slash), and the negative: `GET /notes`, `POST /notes/1/share` and `DELETE /notes/1/share` carry **no** `X-Robots-Tag` (D-14: headers "only on `/share/` responses"). The spec names `/share` with no slash only by "under `/share/`"; whether `GET /share` gets them is unspecified and should be said |
| R-37 | S | A | `%E0%A4%A` on the three routes: 404, body deep-equals `{"error":"not found"}`, and for `/share/` the three headers | send the path with a raw string URL; `fetch` may normalise some escapes: assert the request line if in doubt (use N). Body equality proves "no stack, no path" |
| R-38 | S | **M** / R | 38.1–38.3 forced throw, 38.4 `POST /notes` with `tags:"y"` gives 500 | see seam 3. 38.4 is the check that the new handler is scoped. 38.4 is a status-only test (D-15) |
| R-39 | S | **R** (39.1) + A (39.2, 39.3) | 39.1: reviewer lists the route table: six routes, nothing else (no `robots.txt`, no listing of links, no PUT/PATCH). Optional: a test over `app._router.stack` (Express 4 private API, fine at the pinned 4.22.3) comparing the set of `route.path` + methods. 39.2 `PUT /share/T`: 404 and the three headers. 39.3 `GET /share/` and `GET /share/T/x`: 404 | the 404 for PUT is Express's own HTML ("Cannot PUT"), not JSON: assert status and headers only |

### 6.4 The freeze (A; all green on the baseline)

| Req | Pri | Check | Notes |
|---|---|---|---|
| R-40 | M | A | `201 {"id":1,"text":"hello","tags":["a"]}` with a key set on the server and none sent |
| R-41, R-42, R-44, R-45 | S | A | R-44: elements `[1,true,"A","a",""]` give `["1","true","a","a",""]` |
| R-43 | M | A | 43.1–43.4; 43.4 is the ordering check (`text` before `tags`): 400 not 500 |
| R-46 | M | A | 46.1 empty list `[]`; 46.2 ids `[3,2,1]`; with a key set and no header sent |
| R-47 | S | A (two instances) | fresh instance is empty and numbers from 1 |
| R-48, R-49 | S | A | **status only**, never the body (D-15); the test is named and commented as a known weakness kept under A-3. Express writes the stack to the server's stderr for these, because `NODE_ENV` is unset in the clean environment (RESEARCH O-B8) [reasoned]: **the test log has stack traces by design**, and a definition of done that greps the output for `Error` or a path is wrong |
| R-50 | S | A | `?tags[x]=1` gives `200 []` |
| R-51 | S | A | build a body of exactly 102,401 **bytes** (assert `Buffer.byteLength` first), `content-type: application/json`; `413`; `GET /notes` is empty. A control at exactly 102,400 bytes should be `201`, as RESEARCH O-B10 ran; the criteria do not ask for it, but without it the test cannot tell a 100 kB limit from any limit below the body |
| R-52 | S | A | `x-powered-by` equals `Express`. It conflicts with nothing; do not "tidy" it away (R-61 is Later) |
| R-53 | S | D + A | the two old tests pass, **by name**, and their text is unchanged: `git diff 6483897 <cand> -- test/notes.test.js` shows no hunk inside them. The helper `withServer` (`test/notes.test.js:5-10`) sits outside the lines the criterion names; if the helper changes, say so and say it is outside R-53.1 |

### 6.5 The user's documents (D and H, not tests)

| Req | Pri | Check |
|---|---|---|
| R-54 | S | **D**: `grep -n '^## F3. Public share links (built)' docs/product.md`; then a reader's checklist: for each of D-1, D-3, D-4, D-5, D-6, D-7, D-8, the sentence in `docs/product.md` that states it. "States the edges of D-1 and D-3 to D-8" is not machine-checkable. Also: `git diff` for `docs/product.md` touches only F1 and F3 as D-11 lists (rule 15) |
| R-55 | S | **D**: line 11 of `README.md` equals the quoted sentence **byte for byte** (`sed -n 11p README.md`); the line number matters, and today's line 11 is the "No database…" line [ran: `sed -n 1,20p README.md`]. `git diff` on `README.md` shows only that line. README's `npm ci` on line 7 stays as is: it is not part of this cycle, and RULES §5.1 forbids running it |

Every Must and Should id of TRACE appears above (R-1 to R-55, plus R-68 and R-69, which TRACE lists after R-8). Later R-56 to R-67 have no check.

---

## 3. What the plan must say about how the tests run

- **Command, and only this**: `node --test` from the worktree top, inside the namespace (RULES §5.1, §5.3), after the restricted install. **No arguments**: with no arguments it scans the tree below the current directory (RULES §5.1). RESEARCH O-B14 (**ran**, s3check C2 per that file) says bare `node --test` also runs any test-named file under `tsf/`; the plan should say the checker compares the list of files executed with the list intended, and that no research or check file under `tsf/` is test-named.
- **A test file named `*server.js` is a trap** **[ran]**: under `node --test` the child's `process.argv[1]` was the test file, `…/test/my-server.js`, which satisfies `endsWith("server.js")`, so importing the app from it would start a listener on port 3000 in the test process. Name files `*.test.js`.
- **The child-process tests (C)** need a free port the test chooses itself (RULES gives the agent a PORT, but the repo's tests cannot know it). `PORT=0` is **not** usable for an HTTP check: `listen("0")` gets an OS port **[ran]** (`listen('0') real port: 44461`) but the process prints `notely on :0`, so the test cannot learn the port from stdout. Bind port 0, read the port, close, pass it: a small race, which the plan should name. Children must be killed in a `finally`. The listener has no host (`src/server.js:41`), so these run only in the namespace.
- **Clean environment for the child.** Build the child's environment from nothing plus `PATH`, `PORT` and the key under test. Copying `process.env` brings in a `WORKSPACE_KEY` the runner may have set.
- **Environment mutation in-process.** Tests in one file run one after another by default, so setting and restoring `process.env.WORKSPACE_KEY` around each test is safe; it becomes unsafe if anyone sets `concurrency` or uses `describe` with concurrent subtests. Files run in separate processes, so one file cannot pollute another.
- **Order independence and repeat.** Run the whole suite twice in a row; both must give the same counts. (Not for flakiness statistics; only for hidden state.)
- **Red on the baseline, green on the baseline.** The spec's own claim (SPEC §1): each of the three changes "can be shown by a test that fails on today's code, and everything else behaves as before". So the plan should run the **new test file against the baseline `src/server.js`** (commit `6483897`, a throwaway worktree the supervisor makes) and record: tests of R-1 to R-15 that change behaviour (R-3, R-4, R-5, R-7, R-8, R-11, R-14, R-15, R-68, R-69, and the share routes, which 404 on the baseline) **fail**; the freeze tests (R-12, R-13, R-16 to R-20 except those depending on AND, R-40 to R-53) **pass**. A freeze test that fails on the baseline does not describe today's behaviour. This is **run**, not reasoned, and it needs the baseline checkout; it does not need new commands. Some tests need `makeApp` options that the baseline ignores: acceptable, note which.
- **No `skip`, `todo`, `only`; no weakened assertion** (rule 14): grep the test files for `skip`, `todo`, `.only`; the runner summary must show `skipped 0`, `todo 0`, `cancelled 0`.

---

## 4. The demonstration script: what it must contain

The shortest path through the product with an HTTP client against the real server (`curl` is at `/usr/bin/curl` [ran: `which curl`] and is inside the RULES `PATH`; `node -e` with `fetch` also works). It runs inside **one** `unshare -n sh -c 'ip link set lo up && … node src/server.js & … ; kill'` with the clean environment (RULES §5.3), a throwaway key `tsf-local-<worktree>` (never printed in the record: say "key sent", not its value), an assigned `PORT`, and `127.0.0.1` as host. It starts a **fresh process** for each section because the store is memory. Each step has an exact expected result and is marked pass/fail.

1. **Start with a key.** stdout `notely on :<port>`; stderr empty.
2. **Create** two notes: `{"text":"one","tags":["A","b"]}` gives `201 {"id":1,"text":"one","tags":["a","b"]}`; `{"text":"two","tags":["a"]}` gives id 2.
3. **List, newest first:** `GET /notes` gives `[2,1]`.
4. **The AND filter, shown against OR:** `GET /notes?tags=a,b` gives only note 1 (OR would also give note 2).
5. **Delete refused:** `DELETE /notes/2` with no header gives `401`, `{"error":"unauthorized"}`, `WWW-Authenticate: Workspace-Key realm="notely"`. With a wrong key: 401. `GET /notes` still lists note 2.
6. **Delete allowed:** with the key: `204`, empty; note 2 gone.
7. **Share:** `POST /notes/1/share` gives `201 {"url":"/share/<43 chars>"}`. `curl -i` of that path (prefix `http://127.0.0.1:<port>`) gives `200` and `{id,text,tags}` and the three headers `Cache-Control: no-store`, `Referrer-Policy: no-referrer`, `X-Robots-Tag: noindex`. A second `POST` gives `200` and the same url.
8. **Revoke:** `DELETE /notes/1/share` gives `204`; the old url gives `404 {"error":"not found"}` with the same three headers.
9. **A restart ends links and notes:** stop the process, start it again: `GET /notes` is `[]`; share a note again and the old url is `404` (same-port reuse is fine, nothing can reach the old process).
10. **No key:** start with `WORKSPACE_KEY` unset: stderr holds the exact one-line warning, stdout the listen line; `DELETE` with any header gives `401`; `POST` and `GET /notes` still work.

What the demonstration **cannot** show, and must say so: anything from outside the namespace (no browser, no second machine, RULES §5.3), HTTPS, the operator's boundary (an outside caller failing to reach `GET /notes`), headers surviving a proxy, a link preview bot. It is evidence the product works as specified on loopback; it is not evidence the deployment is safe (A-5). It should also say it is **run** (with date, commit, exit codes) or, if not run in S8, that it is a script not yet run. The demo is not a substitute for the test suite: it exercises about ten criteria.

---

## 5. What stays unverified, and the person's steps (H)

| Unverified | Why, and who closes it |
|---|---|
| **The boundary** (A-5): only `GET /share/<token>` reachable from outside, `GET /notes` not | Operator infrastructure; no proxy on this machine; the user's call and urgent (A-5). H: from a host outside the boundary, `GET /notes` fails and `GET /share/<token>` returns the note; and the same for `POST /notes/1/share`. Section 16 steps 1–2 |
| **HTTPS**: both secrets travel in the request (key in a header, token in the path) | The app speaks plain HTTP (`src/server.js:39-41`). H: the operator terminates TLS and checks it |
| **Headers through the boundary**: a proxy may strip or override `Cache-Control`, `Referrer-Policy`, `X-Robots-Tag`; HEAD/OPTIONS forwarded or not (SPEC §7.2) | The tests show what the app sends, not what the public receives. H |
| **Effect of the directives**: caches, crawlers, browsers, link-preview bots, forwarded copies | Directives, not guarantees (D-13). Nothing here observes a browser or a crawler |
| **Timing safety** of the key comparison | R only; the spec itself limits the claim (RESEARCH O-B4) |
| **Token entropy** | R only: depends on the OS source behind `crypto.randomBytes` |
| **CI** (`.github/workflows/ci.yml`) | `on: pull_request`; this trial opens no pull request and RULES §5.1 marks the workflow NEVER RUN. CI also runs bare `npm ci` (scripts on, audit on) and `actions/*` steps: a different command from what the factory ran. So "CI is green" is **unverified for the whole cycle**; the stand-in is `node --test` in the namespace. Say it; do not call the local run CI |
| **Install** (`npm ci --ignore-scripts…`) and the **registry** | Done outside the namespace, once; the registry's availability is not tested by S8; and the licence/advisory state is dated (RESEARCH O-B16), not rerun (no `npm audit`, RULES §5.1) |
| **Production error output** | The clean environment has no `NODE_ENV` (RULES §5.2), so Express runs in development mode and prints stacks. R-48/R-49/R-38.4 assert status only. What a production setting shows is not run (OUT-5) |
| **A real restart in a deployment**, multi-process, notes lost | R-32 and R-47 test fresh instances in one process. Reasoned: a new process has empty maps. The deployment's restart is the operator's |
| **Legal, personal-data, licence, key distribution, strength of the real key** | The user (SPEC §16 items 3–6). Not testable |
| **Memory, logs, dumps, copies at readers** | SPEC §8.2 says unspecified; unverifiable |
| **Speed, availability, accessibility** | Not applicable (D-18; SPEC §11); no check. A timing printed by the run is information, never a pass/fail |
| **The user's rulings A-2, A-3, A-5** | "Not yet reviewed": the plan's result is conditional on them. If A-5 option 2 is chosen, R-22, R-40, R-46 and the share routes change and their checks with them; the plan should say so once |

**Outside services (SPEC §10) — expected text:** there are none to fake. The checks use: the environment variable (`WORKSPACE_KEY`, a throwaway), the in-process Node `crypto` (controlled in tests), loopback HTTP, and the npm registry only at install. What that leaves unverified is the table above. Naming a fake for a service the product does not call is an invention.

---

## 6. Definition of done: what I expect it to contain

All of these, each with who checks and whether it is run or reasoned:

1. **Every Must and Should row** (57) has a named check from section 2's kinds, and TRACE's tickets, tests and result columns are filled for each; every Later row is untouched. A row whose only check is R or H says so.
2. **`node --test` on the exact candidate commit**, clean environment, inside the namespace: **0 failed, 0 skipped, 0 todo, 0 cancelled**; the pass count equals the number of tests the tickets list (baseline 3 plus new); the list of files executed equals the intended list (no file under `tsf/`). Run twice, same counts. **Run, not reasoned.** Output kept; stack traces from R-48/R-49/R-38.4 on stderr are expected and are not failures.
3. **Red/green on the baseline** (section 3): recorded, run.
4. **Review checklist signed** by someone who did not write the code (rule 18): R-6.1 (order and primitives), R-23.1 (token line), R-31.2 (only if no injection), R-36.5 (where the three headers are set: before routing, every method, case-insensitive prefix, nowhere else), R-39.1 (route table), the D-16 predicate (character table), plus "no robots.txt route" (OUT-6) and "no revoked-token set kept" (D-5). Each finding quotes file and line.
5. **Documents**: R-54, R-55 by `grep`/`sed`/`git diff`, and a reader's check of the D-1 and D-3 to D-8 sentences. Only the listed lines changed (rule 15).
6. **Protected and out-of-scope files unchanged**: `git diff --exit-code 6483897 <cand> -- package.json package-lock.json .github/workflows/ci.yml .gitignore` exits 0 (OUT-8: no new dependency; rule 17); and `git diff --name-only 6483897 <cand> -- . ':(top,exclude)tsf'` lists only `src/server.js`, `test/*.test.js`, `README.md`, `docs/product.md` (and any test helper the plan names). If a ticket changes a protected file by name (rule 16), that ticket's own check applies.
7. **No Later behaviour built**: no `X-Powered-By` removal, no key on listing or creating, no 400 for malformed `tags`, no bounds, no absolute `{url}`, no expiry. Review plus the freeze tests staying green.
8. **No secret in the change**: search the diff for the key value and for `WORKSPACE_KEY=` assignments; test values are throwaways such as `tsf-local-…` or `k` (rule 8).
9. **The demonstration run** (section 4), recorded with commit, date, outputs for steps 1–10, each pass/fail.
10. **A new reader's blessing** of the whole (rule 18), who did not write the tests or the code, and **only the user merges** `main` (rule 1). The record says the result is "ready for the user's review", never "deployed" or "merged".
11. **The unverified list handed to the user** (section 5, SPEC §16): the boundary, HTTPS, the real key, rollout, data/legal, licence. "Done" does not mean the deployment is safe.
12. **A statement per result** whether run or reasoned (rule 14).

---

## 7. What I ran (and what I did not)

All in my scratchpad (`…/scratchpad/x/`), outside the repo, uncommitted, in `env -i HOME=/root/work/tsf-wt/home/3-12-s8check PATH=/usr/bin:/bin:/usr/sbin LANG=C.UTF-8 TMPDIR=$HOME/tmp unshare -n sh -c 'ip link set lo up && …'`. No repo code, no install, no network beyond loopback.

| # | What | Result |
|---|---|---|
| E1 | `Headers.append` twice, then `fetch` to a raw `node:net` listener; and `http.request` with an array value | `Headers.get` gave `"k, k"`; `fetch` put one line `X-Workspace-Key: k, k` on the wire; `http.request` put two lines `X-Workspace-Key: k` |
| E2 | `fetch` with header values `""`, `"  k  "`, `"café"` | `""` is sent as `X-Workspace-Key: ` (present, empty); `"  k  "` is sent as `k` (trimmed by the client); `café` goes as latin1 byte `E9` |
| E3 | `mock.method(crypto,"randomBytes")` on the default export; three modules calling it through default import, named import and `import * as` | default: mocked; named import: **not** mocked; namespace import: **not** mocked |
| E4 | a file `test/my-server.js` in a throwaway folder, run by bare `node --test`, printing `process.argv[1]` | printed the path ending in `my-server.js`: it satisfies `endsWith("server.js")` |
| E5 | base64url token of 32 × `0x41`; last character replaced by its neighbour; `net.listen("0")` | alias decodes to identical bytes and differs as a string; `listen("0")` binds a real OS port (44461) |

Also **ran**: `grep -c` over TRACE (Must 20, Should 37, Later 12; 69 rows) and over SPEC (108 criterion lines, 12 of them Later [reasoned: the 12 Later criteria R-56.1 to R-67.1]); `which curl node unshare ip`; `sed -n 1,20p README.md`.

**Not run:** the repo's tests (the worktree has no `node_modules`; I did not install), the server, anything against the real `src/server.js`, any check that depends on the code that does not exist yet (`WORKSPACE_KEY`, share routes), `gh`, CI. All of section 2's claims about what the tests will see are therefore **reasoned from the spec and the Node/Express facts above**, not observed on the product. I did not re-fetch any external source today; RESEARCH facts are quoted as that file states them, with its own ran/fetched/inferred labels.

---

## 8. The traps, in one list (what a weak section 15 gets wrong)

1. Using `fetch` for R-5 (duplicate header) — it joins them. [ran]
2. Using `fetch` for R-69 and calling it "UTF-8 bytes" — it sends latin1. [ran]
3. Mocking `randomBytes` and finding the mock ignored because the code imports it by name. [ran]
4. "Unset key" tests that leave a throwaway key in the environment, or a child that inherits `process.env`.
5. Reading the key at import time, so one file cannot test two keys.
6. Listing tests for R-38.1/R-38.3/R-31.1 with no seam to make them throw or collide; patching `Map.prototype` instead.
7. Claiming R-6 or R-23 as "tested": they are reviews (timing, entropy). A hundred distinct tokens, or a 401 for a wrong-length key, does not prove either.
8. R-35.1 without asserting that the alias decodes to the same bytes (vacuous). [ran]
9. R-36 headers set with a case-sensitive prefix test: `/SHARE/T` serves the note without them, and R-35.3 still passes.
10. A test file named `*server.js`. [ran]
11. `PORT=0` for the child. [ran]
12. "Exactly one line on stderr" measured before the process ends.
13. Grepping test output for `Error` or a path as a leak check; the old routes print stacks on purpose.
14. Raw sockets left open, so `server.close()` (not awaited) leaves the test process hanging, in a runner with no timeout.
15. Asserting the **whole** 500 body for R-48/R-49 (D-15 says status only), or removing `X-Powered-By` (R-52 keeps it).
16. Declaring a freeze test "passes" without running it on the baseline; or declaring a change test "fails today" without running it.
17. Changing the two old tests' text, or lowering the count, and calling it unchanged (R-53, rule 14); changing `withServer` and not saying so.
18. Padding with fakes for services that do not exist; or writing "CI passes" when CI is never run.
19. Calling the demonstration a test of the boundary or HTTPS.
20. A Later criterion (R-56 to R-67) turned into a test, or a Later behaviour built "while there".
21. The count-based AND (`filter().length === wanted.length`) that duplicate stored tags defeat: no criterion covers it. [reasoned]
22. README's `npm ci` and CI's bare `npm ci` are not the vetted install; a plan that tells a reader to run them breaks RULES §5.1.
