# S3 fix round 1: the supervisor's ruling

On `tsf/spec/RESEARCH.md` at records `07eedbd`, from `tsf/checks/S3/opus/check.md` (Opus, commit 9a8d1c8) and `tsf/checks/S3/s3check/check.md` (s3check, commit 0b3eb3b).

| Defect | Ruling | Fix for the drafter (Astra) |
|---|---|---|
| Opus D-M1, D-M2 (R:100, R:581): an inference about `undefined === undefined` and `"" === ""` is labelled as run | **MUST FIX**, accepted | Split it: [ran] for the header values and the `timingSafeEqual` throw; [inference] for the equalities. Use the replacement text in Opus's check |
| Opus D-M3: the same defects in `research-b.md` | Accepted as an erratum | The slice files stay as they were committed: they are the record of what each drafter wrote. RESEARCH.md supersedes them. No change to the slice |
| s3check M1 (R:563): a Notion quote is not on the page today | **MUST FIX**, accepted | Replace it with the quotes s3check fetched (check.md) |
| Opus D-S1: first-party sources that fill the (a) and (c) gaps (ChatGPT shared links, GitHub and Joplin AND/OR conventions, PrivateBin, Slack's link expander) | SHOULD FIX, accepted | Add them, with the quotes, URLs and fetch times exactly as Opus's check gives them, attributed "fetched by Opus in the S3 check". Do not upgrade anything |
| Opus D-S2, s3check S4: the "obvious approach fails" list dropped five items | SHOULD FIX, accepted | Restore them: the repeated header joined as "k, k"; the RFC 9110 401 MUST; no authority on 401 vs 404; the stack leak depending on NODE_ENV; Node 22 end of life |
| Opus D-S3, s3check S7: merge edits inside Opus-voiced text are undisclosed | SHOULD FIX, accepted | Mark each edit "[merge edit: …]" |
| Opus D-S4: (a)/(c) bullets not tied to spec questions | SHOULD FIX, accepted | Tag each with the question it informs (DRIFT D10, D11, D12, or the AND filter) |
| Opus D-S5: M08 | SHOULD FIX, accepted in short | One line: README "no secrets" against the key is a documentation decision, not a research question (it is settled in the entries) |
| s3check S1: OWASP's 128-bit statement is missing | SHOULD FIX, accepted | Quote it beside the 64-bit floor, and remove "far above" if it overstates |
| s3check S2: B-numbers collide with DRIFT rows | SHOULD FIX, accepted | Rename Opus's ids to O-B1 … O-B17 throughout |
| s3check S3: "(fetched as above)" refers to a dropped method paragraph | SHOULD FIX, accepted | Restore Astra's method and date paragraph |
| s3check S5: `GET /share/%E0%A4%A` returns 400 with a stack, raised before any handler | SHOULD FIX, accepted | Add it as a finding, [ran] by s3check on a throwaway app, under share links and in the "obvious approach fails" list |
| s3check S6: AND prior art (Joplin search help) and the W3C advice on several links per note | SHOULD FIX, accepted | Add both. Say plainly that section (c) is thin and what it did not find |
| Opus D-N1 to D-N6, s3check notes | NOTE | Apply the cheap ones: Joplin "one link per note" is server-v2.0.2 (2021-05-25); the advisory title is "route parameters"; label R:582's widening and R:367 as inference; note that bare `node --test` would also run test-named files under `tsf/`; note that `res.json` sends a weak ETag and no Cache-Control. Leave the prices; they cost nothing |

Second round at most. The checkers then verify only what changed.
