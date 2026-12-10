# S3 slice (b) — what I expect to find, written before fetching

This was written on 2026-12-11 UTC, before I fetched any page or ran any experiment for this slice. Everything below is **recalled, not fetched**. The findings in `research-b.md` are compared with it in that file's section "Expectations vs findings".

| # | Topic | What I expect |
|---|---|---|
| E1 | Node 22 support status | Node 22 is **Maintenance LTS** on 2026-12-11. It entered Active LTS in 2024-10 and moved to Maintenance in about 2025-10. Its end of life is **2027-04-30**. |
| E2 | `crypto.randomBytes` | The docs call it "cryptographically strong pseudorandom data". 32 bytes give 256 bits. |
| E3 | base64url encoding | Buffer `'base64url'` encoding has existed since about v15.7/v14.18. It emits no padding and uses `-` and `_`, so the token is safe in a path segment. |
| E4 | `crypto.timingSafeEqual(a, b)` | It throws (`ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH`, a RangeError) when the lengths differ. The docs say both must be the same byte length. The usual way round it is to hash both sides (for example SHA-256 or HMAC) to a fixed length first. |
| E5 | Repeated or blank request header | Node's `message.headers` joins repeated values of an unlisted header such as `x-workspace-key` with `', '`. Only listed headers (for example `authorization`, `user-agent`, `host`) are de-duplicated by discarding. `set-cookie` is an array. An empty header value arrives as `''`. Header names are lowercased. `req.get()` is case-insensitive. |
| E6 | What a 401 must carry | RFC 9110 §15.5.2: "The server generating a 401 response MUST send a WWW-Authenticate header field … containing at least one challenge". §15.5.4 says that a server wishing to hide that a resource exists from an unauthorised client may answer 404 in place of 403. I do not expect any authoritative text on ordering a 401 against a 404 beyond that. |
| E7 | `express.json` body limit | body-parser 1.20.x defaults `limit` to `'100kb'` and `strict` to `true`. `type` is `'application/json'`. On a request that is too large it returns 413 (`entity.too.large`). |
| E8 | Express 4 default error handler | It sends the stack trace in the response when not in production. The stack is omitted when `env` is `'production'`, and `app.get('env')` comes from `NODE_ENV`, defaulting to `'development'`. |
| E9 | Express 4 query parsing | The default `query parser` is `"extended"` (qs). `?tags=a&tags=b` gives `['a','b']` and `?tags[x]=1` gives `{x:'1'}`. qs `arrayLimit` is 20, `parameterLimit` 1000 and `depth` 5. Express 5 changed the default to `"simple"`. |
| E10 | Response headers for a share page | `X-Robots-Tag: noindex` is defined by Google Search Central, not by an RFC. `Referrer-Policy: no-referrer` is a W3C spec, with MDN as reference. `Cache-Control: no-store` is RFC 9111 §5.2.2.5. |
| E11 | `node --test` on Node 22 | With no arguments it searches the default glob patterns, including `**/*.test.{cjs,mjs,js}` and `**/test/**/*.{cjs,mjs,js}`, excluding `node_modules`. The test runner is Stable. Global `fetch` is stable in v21 and later. |
| E12 | Express 4 support status | Express 5.0 came out 2024-10, and 5.1 became npm `latest` in 2025-03. Express 4 is in maintenance, with a stated EOL some time after 2025, perhaps 2026-10-01. **I am unsure.** If 4.x is already EOL on 2026-12-11, that is a significant finding. |
| E13 | Advisories for the locked versions | Nothing open for express 4.22.3, body-parser 1.20.9, qs 6.16.3, path-to-regexp 0.1.13, cookie 0.7.2, send 0.19.2, serve-static 1.16.3. These are all post-fix versions of the 2024 batch (CVE-2024-45296, -43796, -45590, -47764, -43799, -45590). There may be newer 2025–2026 advisories I do not know of. |
| E14 | Is anything missing from the runtime? | Nothing. `crypto` (randomBytes, timingSafeEqual, createHash/createHmac), Buffer base64url, Express routing and `node:test` cover every need. No new dependency is needed. |

**Where I expect the obvious approach to fail.** These are the points the research is meant to test:
- `timingSafeEqual` on raw strings of unequal length throws, and a 500 caused by that throw would itself leak information.
- A repeated `X-Workspace-Key` header becomes `"k, k"`, so it fails, and a comma inside a key would be ambiguous.
- The documents' bare 401 conflicts with RFC 9110's MUST for `WWW-Authenticate`.
- The default error handler leaks the stack unless `NODE_ENV=production`, which the clean environment forbids.
- `?tags[x]=1` becomes an object.
- Express 4 may have reached end of life.
