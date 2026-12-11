# S9 delta 4: the blessing's fixes (r2) (Opus)

**What I read, read-only:**
- `tsf/checks/S9/blessing/report.md` and `RULING.md` at `ab1a37a`;
- `git -C /root/work/tsf-wt/records diff 3f84f7a ab1a37a -- tsf/spec/SPEC.md`;
- for cross-reference, the entry changes in the same range (A-2, D-9 and D-27, "Whose call" moved to the supervisor), and DECISIONS and ASSUMPTIONS at `ab1a37a`.

`L:n` is a line of SPEC.md at `ab1a37a`.

**Source check, x13, [ran]** 2026-12-11. A throwaway Express 4.22.3 app (my vetted install), clean environment, `unshare -n`, outside the repo, never committed (rule 12). It had the D-13 predicate (`^/share/`, ignoring case), a share router with `GET /share/:token`, and an old-style `GET /notes` that answered `LIST-ALL-NOTES`. Raw HTTP requests:

| Raw path | Answer |
|---|---|
| `/share/../notes` | 404 (HTML), D-13 headers set |
| `/share/%2e%2e/notes` | 404, headers |
| `/SHARE/x/../../notes` | 404, headers |
| `/share/..%2Fnotes` | matched the share route with token `"../notes"`; in the product, a lookup miss, so 404 |
| `/%73hare/<43 chars>` | 404, **no** headers: the app matches the raw path, so an encoded `s` is not `/share/` |
| `/%6Eotes` | 404 |
| `//notes` | 404 |

**The app itself never routes any of these to `GET /notes`.** Express does not resolve dot segments, and matches routes on the raw path.

---

## 1. PROPOSE FIX rows

| Row | Verdict | Evidence |
|---|---|---|
| R-36.5 against R-70 | **PASS** | L:432: "where the three headers are set **together** … on every path under `/share/`, and on no other path … R-70's `Cache-Control: no-store` on the answer to `POST /notes/:id/share` is set separately by that route, and is not part of this rule." That agrees with D-13 (the three headers, `/share/` only, ignoring case) and D-24 (`no-store` only, on that answer). §15's R-36.5 row (L:965) already says POST `/notes/1/share` carries `no-store` (R-70) and not the other two. There is no conflict left. |
| §15.3: each process its own environment | **PASS** (N-1) | The added sentence: "Each process has its own environment: step 0's process is started **without** `WORKSPACE_KEY`; every later process is started with `WORKSPACE_KEY=tsf-local-<worktree name>`." That fits step 0 and RULES §5.2: `WORKSPACE_KEY` is a throwaway value, passed only where needed, and leaving it out is a subset of the clean environment. |
| §16 step 2: the boundary's matching contract | **FAIL** (M-1) | See §2. |
| Not a PROPOSE FIX row: A-2's owner moved in the same commit | **FAIL** (S-1) | SPEC still calls A-2 the user's call; see S-1. |
| "The only configured secret" | **PASS** (N-2) | §2 Operator row, §8.2 and §17 "Workspace key" now say "the only configured secret; share tokens are secrets too". That agrees with D-11 and §8.1's token row ("Bearer secret"). |
| Nothing else moved, besides the revision line | **PASS** | The SPEC diff has seven hunks: the revision line (L:3, "r2"), §2, R-36.5, §8.2, §15.3, §16 step 2 and §17. All are listed by the ruling. |

## 2. §16 step 2's boundary rule, examined

The new text: "forward a request only when its path, **after percent-decoding and ignoring case, starts with `/share/`**, and refuse everything else. Check from outside: `GET /notes`, `GET /Notes` and `GET /%6Eotes` are refused; `GET /share/<token>`, `GET /SHARE/<token>` and `GET /share/<token>/` answer the note; `POST /notes/1/share` is refused."

**Could `/share/../notes` reach a workspace route?**
- At the app: **no** (x13: 404).
- At a proxy: **yes, under the rule as written**, if the proxy tests the decoded path as the rule says, but then forwards a *normalised* path. Many proxies resolve dot segments and decode before forwarding, depending on configuration.
  - `/share/../notes` and `/share/%2e%2e/notes` both start with `/share/` after percent-decoding, so the rule forwards them.
  - A proxy that forwards the normalised form sends `/notes`, and the app answers with **every note** (`GET /notes` is open, DRIFT B14).
- The rule never says to refuse dot segments, or to forward exactly what was matched. *[reasoning]* The proxy behaviour is a configuration fact the factory cannot test here (RULES §5.3).

**Could `/%73hare/` get through?** The rule forwards it (decoded, it starts with `/share/`). The app answers 404 **without** the D-13 headers, because the app tests the raw path (x13). That leaks nothing, but the rule's premise, "The app matches the prefix `/share/` … decodes the token", is only half right:
- the app decodes the **token**, the route parameter (D-6; R-35.4);
- it does **not** decode the **prefix**.

So the boundary should test the prefix as written, ignoring case only. It should decode only the token segment.

**Are the stated outside checks right?** Each listed check is correct:
- `/notes`, `/Notes` and `/%6Eotes` refused;
- `/share/<token>`, `/SHARE/<token>` and `/share/<token>/` answer;
- `POST /notes/1/share` refused.

But the list leaves out:
- the dot-segment and encoded-slash cases (the leak above);
- a wrong method on `/share/` (the rule forwards only GET and HEAD);
- `HEAD`;
- a percent-encoded token character (R-35.4);
- whether the three headers survive the proxy, which §15.4 asks the operator to check.

## 3. Defects

### MUST FIX

**M-1. §16 step 2 (L:1064): the boundary rule can forward `/share/../notes` or `/share/%2e%2e/notes` to `GET /notes` at a proxy that matches the decoded path but forwards a normalised one.** That exposes every note, which is A-5's whole risk.

**Fix:** replace the sentences from "The app matches the prefix …" to the end of the outside checks with:

> "The app routes on the path as received: it matches the prefix `/share/` without regard to case, percent-decodes only the token, and accepts one trailing slash (D-6, D-13; R-35). The boundary's rule must match the same set and forward exactly what it matched:
> - forward only `GET` and `HEAD` whose path, ignoring case, is `/share/<token>` or `/share/<token>/`, where `<token>` is one path segment that, after percent-decoding, contains no `/`, `\` or `.`;
> - forward that path byte for byte as received, with no decoding, normalisation or rewriting;
> - refuse everything else, including any path with a `.` or `..` segment, `//`, or an encoded `/` (`%2F`) or `\` (`%5C`).
>
> Check from outside:
> - refused: `GET /notes`, `GET /Notes`, `GET /%6Eotes`, `GET //notes`, `GET /share/../notes`, `GET /share/%2e%2e/notes`, `GET /share/..%2Fnotes`, `POST /share/<token>`, `POST /notes/1/share`;
> - answer the note, carrying the three D-13 headers: `GET /share/<token>`, `GET /SHARE/<token>`, `GET /share/<token>/`, and `GET /share/` followed by the token with one letter percent-encoded;
> - `HEAD /share/<token>` answers 200 with no body."

### SHOULD FIX

**S-1. A-2's owner, against the entries.** In this same commit, A-2's "Whose call" moved from user to supervisor (ASSUMPTIONS, A-2: "moved from user on 2026-12-11 after the S10 consultant"). SPEC still calls A-2 "the user's call, not yet reviewed" on 10 lines: L:23, L:572, L:576 (twice), L:590, L:610, L:643, L:657, L:912 and L:916. A-3 and A-5 remain the user's (ASSUMPTIONS: `Whose call: user (scope)`, and `user (scope, and a fact only the user has …)`). D-9 and D-27 are not called the user's anywhere in SPEC.

**Fix:**
- L:23: "(A-2, option 1, the supervisor's call; a named audience or accounts would be the user's call)".
- L:572: "Throughout §§7–9, A-3 and A-5 are the user's calls, not yet reviewed; A-2 is the supervisor's."
- L:576 and L:590: drop "the user's call, not yet reviewed" after A-2.
- L:610 and L:643: "(A-2, the supervisor's call; A-3, the user's call, not yet reviewed; …)".
- L:657, L:912 and L:916: "A-3 and A-5 remain the user's calls, not yet reviewed".

The rule: wherever A-2 is cited as the user's call, cite it as the supervisor's. TRACE is unaffected.

### NOTE

- **N-1. §15.3's opening paragraph** still reads "start the vetted `PORT=<assigned digits> node src/server.js` in the background with `WORKSPACE_KEY=tsf-local-<worktree name>`". The added sentence below it overrides that for step 0. **Fix (optional):** in the opening paragraph, write "…with `WORKSPACE_KEY=tsf-local-<worktree name>` (except step 0; see below)".
- **N-2. R-55's title (L:527): "`README.md` names the one secret".** It is consistent with README's "One setting holds a secret". For the new wording, it could read "names the one configured secret". Optional.

## 4. Checked / not checked

**Ran:**
- read-only `git -C records`: `cat-file`, `log 3f84f7a..ab1a37a`, `diff --stat`, the SPEC diff, the entries diff, `show` of SPEC, DECISIONS and ASSUMPTIONS at `ab1a37a`;
- greps for "user's call" with A-2, "secret", and §15's R-36.5 row;
- x13, as above, with the clean environment `env -i HOME=/root/work/tsf-wt/home/3-01-opus PATH=/usr/bin:/bin:/usr/sbin LANG=C.UTF-8 TMPDIR=…/tmp` (fewer variables than RULES §5.2; no git or npm variables, since neither ran) and `unshare -n sh -c "ip link set lo up && node …/x13-paths.mjs"`. The output is in my scratchpad.
- a commit with a secret scan.

**Not checked:**
- any real proxy's normalisation behaviour. That is the operator's configuration, not testable here (RULES §5.3); M-1 rests on reasoning about it, and x13 only shows what the app does.
- the S10 consultant's report, beyond the entries it moved.

**Not done:** no write to records, no fixes, no `gh`/push/fetch, no product code.
