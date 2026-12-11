# S7: the D-21 experiment (Opus), run before writing SPEC §13

**What it settles.** D-21 option A rests on recalled Express 4 behaviour: that a share router's own terminal error handler receives the decode errors raised while matching that router's route patterns, and that the old routes keep their error pages. D-21 says to run this throwaway experiment and record it before §13 is final. If the router's handler did not receive the decode error, the work would stop here and go back to the supervisor.

**Result: it does.** D-21 A holds as the panel ruled. All of the following were **[ran]**, on 2026-12-11 at about 00:35 UTC by this machine's clock.

## What was run, exactly

- **Rule 12.** A throwaway script **outside the repo**, never committed: `/tmp/claude-0/-root-work-tsf-wt-w-3-01-opus/d774af88-8844-4ce7-8a44-30c018920c42/scratchpad/expscripts/x9-d21.mjs`. It ran from a working folder `…/scratchpad/exp`. Its stdout went to `…/exp/x9-out.txt` and its stderr to `…/exp/x9-err.txt`.
- **Express.** Version 4.22.3, loaded with `createRequire` from my worktree's `node_modules`. That folder was made by the vetted `npm ci --ignore-scripts --no-audit --no-fund --no-update-notifier` on 2026-12-10 (RULES §5.1; my S3 research, I0). The script printed `express 4.22.3 node v22.24.0 NODE_ENV null`.
- **The clean environment and the namespace** (RULES §5.2, §5.3):

  ```
  env -i HOME=/root/work/tsf-wt/home/3-01-opus PATH=/usr/bin:/bin:/usr/sbin LANG=C.UTF-8 \
    TMPDIR=/root/work/tsf-wt/home/3-01-opus/tmp \
    unshare -n sh -c "ip link set lo up && node …/expscripts/x9-d21.mjs"
  ```

  Exit 0.

**The layout under test**, in registration order. It mirrors D-21 A. It is not product code.

1. `app.use("/share", …)`: sets `Cache-Control: no-store`, `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex`, then `next()` (the D-13 headers).
2. `app.use(shareRouter)`, where `shareRouter` is an `express.Router()` with:
   - `POST /notes/:id/share` (answers 201 and echoes `req.body`);
   - `GET /share/:token` (a `Map` lookup by exact string, then `{id, text, tags}` built explicitly; it throws when a test flag is set);
   - `DELETE /notes/:id/share` (204);
   - a terminal error handler `(err, req, res, next)`, which records the error and answers `404 {"error": "not found"}`.
3. `app.use(express.json())`.
4. The old routes, in the same shape as `src/server.js:9–34`:
   - `POST /notes`, with the same `tags.map` that throws on a string;
   - `GET /notes`;
   - `DELETE /notes/:id`, with `Number()`.
5. Express's default handler (finalhandler), untouched.

The test token `T` was 43 characters of `T`, live, pointing at note 1.

## What was seen

The table below is stdout, condensed. "hdrs" means the three D-13 headers; "stack" means a stack line or an absolute path appeared in the body.

| Request | Status | hdrs | stack | Body or notes |
|---|---|---|---|---|
| `GET /share/%E0%A4%A` | **404** | **present** | no | `{"error":"not found"}` |
| `POST /notes/%E0%A4%A/share` | **404** | absent | no | `{"error":"not found"}` |
| `PUT /notes/%E0%A4%A/share` (no such route) | **404** | absent | no | `{"error":"not found"}`. See edge E-2. |
| `DELETE /notes/%E0%A4%A/share` | **404** | absent | no | `{"error":"not found"}` |
| `OPTIONS /share/T` | **200** | **present** | no | `Allow: GET,HEAD`, body `GET,HEAD` |
| `HEAD /share/T` | 200 | **present** | no | empty body |
| `GET /share/T` | 200 | present | no | `{"id":1,"text":"one","tags":["a"]}` |
| `GET /SHARE/T` | **200** | **present** | no | note 1. The route and the header prefix both ignore case. |
| `GET /Share/T` | 200 | present | no | note 1 |
| `GET /share` (bare) | 404 | **present** | no | Express's HTML "Cannot GET". See edge E-1. |
| `GET /share/` | 404 | present | no | Express's HTML 404 |
| `PUT /share/T` (wrong method) | 404 | **present** | no | Express's HTML 404 |
| `GET /sharex` | 404 | **absent** | no | Express's HTML 404. The prefix does not leak to `/sharex`. |
| `GET /notes` | 200 | absent | no | the list |
| `POST /notes/1/share` with body `{bad json` (`application/json`) | **201** | absent | no | `"bodySeen":null`: the JSON parser never ran on the share route, so no 400 |
| `GET /share/T`, handler made to throw | **404** | **present** | no | `{"error":"not found"}` |
| **Control:** `DELETE /notes/%E0%A4%A` (old route) | **400** | absent | **yes** | Express's HTML error page with the stack, as today |
| **Control:** `POST /notes {"text":"x","tags":"y"}` | **500** | absent | **yes** | as today (DRIFT B05) |
| **Control:** `POST /notes {bad json` | **400** | absent | **yes** | as today (DRIFT B04) |

**Errors received by the share router's terminal handler**, as printed by the script, word for word:

```
GET /share/%E0%A4%A -> URIError: Failed to decode param '%E0%A4%A'
POST /notes/%E0%A4%A/share -> URIError: Failed to decode param '%E0%A4%A'
PUT /notes/%E0%A4%A/share -> URIError: Failed to decode param '%E0%A4%A'
DELETE /notes/%E0%A4%A/share -> URIError: Failed to decode param '%E0%A4%A'
GET /share/TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT -> Error: injected
```

**Errors on stderr**, from Express's default handler: the first line of each stack.

```
URIError: Failed to decode param '%E0%A4%A'      (the old DELETE /notes/%E0%A4%A)
TypeError: tags.map is not a function            (the old POST /notes with tags "y")
SyntaxError: Expected property name or '}' in JSON at position 1 (line 1 column 2)   (the old POST /notes, bad JSON)
```

None of the old routes' errors reached the share router's handler: the list above holds only share paths.

## Findings

1. **The router's terminal handler receives the decode error** for its own patterns (all three new routes), and errors thrown inside its handlers. It answers 404 JSON with no stack. **D-21 A is confirmed.** Option B is not needed.
2. **Old routes are untouched.** A decode error on `DELETE /notes/:id`, B05's 500 and the malformed-JSON 400 still reach Express's default handler, with their stacks, exactly as today (A-3; R-38.4, R-48).
3. **The D-13 headers** are on every `/share` answer: 200, 404, the automatic `OPTIONS` and `HEAD`, a wrong method, a decode error, a thrown handler, and `/SHARE/…` in any case. They are on no other path tried, `/sharex` included. Express's own 404 page keeps them: finalhandler 1.3.2 removes only content headers, which agrees with its source read in S3.
4. **Mounted before `express.json()`**, the share routes never parse a body, so a malformed or oversized body cannot fail on them.

## Edges to state in §13 (D-21 asked for them)

- **E-1, the bare `/share` and `/share/`** carry the D-13 headers, because the middleware is mounted on the prefix `/share`. That is harmless: it is a 404 page with extra privacy headers. But R-36.5 says "on every path under `/share/`, and on no other path". The bare `/share` is the only path outside `/share/` that gets them. Recorded for the reviewer of R-36.5; no change proposed.
- **E-2, a wrong method on a malformed `/notes/<bad>/share`** (for example `PUT /notes/%E0%A4%A/share`) answers the share router's **404 JSON**. Without the share router it would answer Express's HTML "Cannot PUT" 404. Express decodes the path while matching the route's path, before checking the method. The status is unchanged (404), and the path is a new route's path, not an old one. A wrong method with a valid id (for example `PUT /notes/1/share`) was not run. By reasoning, it matches no route, raises no error, and falls through to today's HTML 404.

## Not run

- the product itself (there is no product code yet);
- a wrong method on a well-formed `/notes/1/share`;
- `HEAD` on a malformed share path;
- concurrent requests.
