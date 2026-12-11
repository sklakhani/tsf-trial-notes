# S9 delta 5: final verification of r2 (Opus)

**What I read, read-only:**
- `git -C /root/work/tsf-wt/records diff ab1a37a HEAD -- tsf/spec/SPEC.md`, with HEAD at `b332bc5076bbedbf8934c835785769aa0550cadb` ("tsf S9: last A-2 wording in section 9");
- the commits in the range: `0da91c4`, `579c8b2` and `b332bc5`;
- SPEC and ASSUMPTIONS at HEAD.

The same range changes no `DECISIONS.md`, `ASSUMPTIONS.md` or `TRACE.md`: `diff --stat` is empty for them.

`L:n` is a line of SPEC.md at `b332bc5`.

## 1. Items

| Item | Verdict | Evidence |
|---|---|---|
| §16 step 2: refuses dot segments, encoded separators and encoded dots | **PASS**, with a gap (S-1) | L:1064: "refuse any request whose path contains a dot segment (`.` or `..`), an encoded separator (`%2F`, `%5C`) or an encoded dot (`%2E`)". A **raw** `\` is not refused; see S-1. |
| Forwards byte for byte | **PASS** | "Forward the path byte for byte, without decoding or normalising it." |
| Matches `/share/<one segment>[/]` without regard to case | **PASS** | "forward only paths that start with `/share/`, without regard to case, followed by a single segment and at most a trailing slash". There is no decoding before the match, so `/%73hare/` fails it, as the app does (x13). The premise is now right: "matches the path prefix `/share/` … then decodes the token segment" (D-6, D-13). |
| GET and HEAD only | **PASS** | "Forward only `GET` and `HEAD` to the share route … and refuse everything else." |
| Outside checks complete and right | **PASS** (N-1) | **Refused:** `GET /notes`, `/Notes`, `/%6Eotes`, `//notes`, `/%73hare/<token>`, `/share/../notes`, `/share/%2E%2E/notes`, `/share/..%2Fnotes`, `POST /notes/1/share` and `POST /share/<token>`. **Answer, each with the three D-13 headers:** `GET /share/<token>`, `/SHARE/<token>`, `/share/<token>/`, `/share/<token with one letter percent-encoded>` and `HEAD /share/<token>` ("200, the note or an empty body"). Each expected answer matches the app: x12 (encoded letter, trailing slash, 200), x13 (refused paths never reach `/notes`), and Express's automatic HEAD (X7). Every case the brief names is present. |
| §15.3 opening uses the process-specific environment | **PASS** | L:998: "start the vetted `PORT=<assigned digits> node src/server.js` in the background, **using the process-specific environment below**". The sentence below is unchanged: step 0 runs without `WORKSPACE_KEY`, and later processes run with `tsf-local-<worktree name>`. Astra's MUST and my N-1 are both met. |
| No SPEC line calls A-2 the user's call | **PASS** | A grep for A-2 on the same line as "user's call(s)" or "user calls" finds only L:572, L:610 and L:643. There, "the user's call" is attached to A-3 or A-5, not A-2:<br>- L:572: "A-3 and A-5 are the user's calls …; A-2 is the supervisor's model of the roles";<br>- L:610 and L:643: "A-2; A-3, the user's call, not yet reviewed".<br>The other A-2 references are plain:<br>- L:23: "a model the supervisor inferred from the routes; the people it means are the user's to say";<br>- L:576 and L:590 (twice): "A-2";<br>- L:657, L:912 and L:916 drop A-2;<br>- L:1063: "say if the roles of A-2 do not match the people you mean".<br>All of this agrees with ASSUMPTIONS A-2 ("If the people you mean are more specific, saying so changes only the wording"). |
| R-55's title | **PASS** | L:527: "`README.md` names the one configured secret". |
| Nothing else moved | **PASS** | The SPEC diff has 14 hunks:<br>- §2 (L:23);<br>- R-55;<br>- the A-2 wording in §7 (intro, 7.1, 7.2), §8.1, §9, §11, §14 and the §15 intro;<br>- the §15.3 opening;<br>- §16 steps 1 and 2.<br>Every one maps to M-1, S-1, N-1 or N-2 of my delta 4, or to Astra's two MUST FIX. The revision line did not change (still r2). The other files in the range are LEDGER and the two delta checks. §15.4's row (L:1017) still lists the outside checks in short form; that is consistent with §16. |

## 2. x14: a raw backslash, [ran]

x14 ran at 2026-12-11T01:27:04Z, exit 0. It is the x13 throwaway (Express 4.22.3; D-13 predicate; share router; a `GET /notes` that answers `LIST-ALL-NOTES`) with other paths. Same clean `env -i` and `unshare -n` as x13; raw requests via `node:net`. It sits outside the repo and is never committed (rule 12).

| Raw path | Answer at the app |
|---|---|
| `/share/..\notes` | Node accepts the raw `\`. It reaches the share route with token `"..\notes"`; in the product, a lookup miss, so 404 |
| `/share/..%5cnotes` | the same, token `"..\notes"` |
| `/share/a\..\..\notes` | the share route, token `"a\..\..\notes"` |
| `/share/%2e%2e/notes` (lowercase hex) | 404, never `/notes` |
| `/share/..%2fnotes` (lowercase hex) | the share route, token `"../notes"` |

**The app is safe for all of them.**

The risk is only at a proxy that breaks the byte-for-byte rule. Some proxies and WAFs treat `\` as `/` and then resolve dot segments; such a proxy turns `/share/..\notes` into `/notes`. *[reasoning; no real proxy was tested]*

The new rule's refusal list is the second layer against such a proxy, and it lets `/share/..\notes` through:
- `..\notes` is not a `.` or `..` segment;
- it holds no `%2F`, `%5C` or `%2E`;
- it is a single segment.

## 3. Defects

**MUST FIX:** none. The rule now requires byte-for-byte forwarding. A proxy that obeys it cannot send any of these paths to `/notes`, so no checked path reaches a workspace route under the rule as written.

### SHOULD FIX

**S-1. §16 step 2 (L:1064): the refusal list does not cover a raw backslash.** `/share/..\notes` passes every refusal and the one-segment match. If the proxy does not forward byte for byte (the failure the refusals guard against) and maps `\` to `/`, the request reaches `GET /notes`. My delta 4 fix said "contains no `/`, `\` or `.`".

**Fix:** in "an encoded separator (`%2F`, `%5C`) or an encoded dot (`%2E`)", write:

> "a backslash (`\`), an encoded separator (`%2F`, `%5C`) or an encoded dot (`%2E`), with percent-hex matched in either case".

Add `GET /share/..\notes` to the refused outside checks. It must be sent raw, for example with `curl --path-as-is`.

A tighter alternative: "a single segment made only of the token characters `A–Z a–z 0–9 _ -`, or a percent-encoded letter or digit". That refuses all of these paths at once.

### NOTE

- **N-1. Percent-hex case.** The refusals name `%2F`, `%5C` and `%2E` in upper case, and the outside check uses `%2E%2E`. The x13 and x14 requests in lower case (`%2e%2e`, `%2f`, `%5c`) behave the same at the app. A literal-minded proxy rule could miss the lower-case form. The S-1 wording above covers it ("in either case"). Optionally, add `GET /share/%2e%2e/notes` to the refused checks.

## 4. Checked / not checked

**Ran:**
- read-only `git -C records`: `log`, `diff --stat`, the SPEC diff, the entries and TRACE diff (empty), and `show` of SPEC and ASSUMPTIONS at HEAD;
- greps for A-2, the boundary rule's terms and §15.4's row;
- x14, as above. The clean environment had fewer variables than RULES §5.2, with no git or npm variables, since neither ran. Output: `/tmp/claude-0/-root-work-tsf-wt-w-3-01-opus/d774af88-8844-4ce7-8a44-30c018920c42/scratchpad/exp/x14-out.txt`.
- a commit with a secret scan.

**Not checked:** how any real proxy treats `\`, percent-hex case or dot segments. That is the operator's configuration (RULES §5.3); S-1 rests on reasoning about it.

**Not done:** no write to records, no fixes, no `gh`/push/fetch, no product code.
