# Research for notely cycle 1

This is a research reference, not a specification or approval of an implementation. The user chose key-guarded deletion, AND tag filtering and public share links; other behaviour remains as code has it (tsf/source/2026-12-10-run2-A1-answer.md:12). Proposals below are explicitly labelled and remain for the specification to decide. No new dependency is proposed.

## Provenance, dates and reading guide

Astra and Opus recorded expectations before their searches, respectively in tsf/checks/S3/astra/research-a-c.md and tsf/checks/S3/opus/research-b-expectations.md. Their hypotheses are not evidence. Opus fetched primary sources and ran experiments X1–X4; Astra fetched product documentation and first-hand reports. All external fetches were on **2026-12-10 UTC**, according to each worker's clock, despite the brief's anticipated 2026-12-11 date. In the Opus findings, [fetched] and [ran] refer to Opus, not Astra; [inference] and [recalled, not fetched] remain distinct. Source IDs S1–S29 resolve to the URL, displayed date and fetch time in the source log below. For Astra's sources each link carries its date and fetched status in the product section. Opus's experiment details and limitations are included below. None of these findings was independently rerun in this merge.

## Delete key check

**Reading correction:** The product document specifies 401 and is silent about WWW-Authenticate; silence is not a conflict with adding that header. RFC 9110 requires an applicable challenge. Whether a particular custom challenge is valid or interoperable is not established; Opus did not fetch the scheme registry. An early length check may reveal length, but hashing does not establish that the complete comparison is timing-safe.

### B4. Comparing the key: `crypto.timingSafeEqual` and its equal-length requirement

**[fetched] S3, `crypto.timingSafeEqual(a, b)`:**

> "This function compares the underlying bytes that represent the given `ArrayBuffer`, `TypedArray`, or `DataView` instances using a constant-time algorithm."

> "`a` and `b` must both be `Buffer`s, `TypedArray`s, or `DataView`s, and they must have the same byte length. An error is thrown if `a` and `b` have different byte lengths."

> "Use of `crypto.timingSafeEqual` does not guarantee that the _surrounding_ code is timing-safe. Care should be taken to ensure that the surrounding code does not introduce timing vulnerabilities."

The same page says it is "suitable for comparing HMAC digests or secret values like authentication cookies or [capability urls](https://www.w3.org/TR/capability-urls/)".

**[ran] X1:**

| Inputs | Result |
|---|---|
| unequal-length Buffers (`"abc"` vs `"abcd"`) | throws `RangeError`, `ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH`, "Input buffers must have the same byte length" |
| two strings | throws `TypeError`, `ERR_INVALID_ARG_TYPE`: "The "buf1" argument must be an instance of ArrayBuffer, Buffer, TypedArray, or DataView." |
| equal Buffers | `true` |
| SHA-256 of each side, then compared (`"abc"` vs `"abcd"`) | `false`, no throw |

**Where the obvious approach fails.**
- `timingSafeEqual(Buffer.from(header), Buffer.from(key))` **throws on any wrong key of a different length**. Unhandled, that becomes a 500 from Express's default error handler. Under the current environment that 500 carries the stack trace in the response body (B8). The documents require a 401 (`docs/product.md:8`), so that would be a defect and a leak at once.
- A length check placed before the comparison avoids the throw, but it reveals the key's length through timing. That is the "surrounding code" the documentation warns about.
- **[inference]** Hashing both sides to a fixed length first (SHA-256 or an HMAC) removes the unequal-length comparison throw; this alone does not establish that processing input of different lengths has no timing signal. `createHash` is in `node:crypto`, so no dependency is needed.

**Proposal (spec decides):** require `sha256(header)` vs `sha256(WORKSPACE_KEY)` through `timingSafeEqual`, or state the same behaviour in black-box terms: "any wrong key, of any length, gives 401".

### B5. How Node presents a repeated, blank or padded `X-Workspace-Key`

**[fetched] S5, `message.headers`:**

> "Key-value pairs of header names and values. Header names are lower-cased."

> "Duplicates of `age`, `authorization`, `content-length`, `content-type`, `etag`, `expires`, `from`, `host`, `if-modified-since`, `if-unmodified-since`, `last-modified`, `location`, `max-forwards`, `proxy-authorization`, `referer`, `retry-after`, `server`, or `user-agent` are discarded. … * `set-cookie` is always an array. … * For duplicate `cookie` headers, the values are joined together with `; `. * For all other headers, the values are joined together with `, `."

**[fetched] S5, `message.headersDistinct`:**

> "Similar to [`message.headers`][], but there is no join logic and the values are always arrays of strings, even for headers received just once."

**[fetched] S14, Express 4 `req.get(field)`:**

> "Returns the specified HTTP request header field (case-insensitive match)."

**[fetched] S9, RFC 9110 §5.3:**

> "A recipient MAY combine multiple field lines within a field section that have the same field name into one field line … separated by a comma"

> "a sender MUST NOT generate multiple field lines with the same name in a message … unless that field's definition allows multiple field line values to be recombined as a comma-separated list"

**[ran] X1**, with raw HTTP/1.1 requests sent to an Express 4.22.3 app:

| Request | `req.headers["x-workspace-key"]` | `req.get("X-WORKSPACE-KEY")` | `req.headersDistinct[...]` |
|---|---|---|---|
| two lines `X-Workspace-Key: k` | `"k, k"` | `"k, k"` | `["k","k"]` |
| `X-Workspace-Key:` (empty) | `""` | `""` | `[""]` |
| `X-Workspace-Key:   k   ` | `"k"` (surrounding whitespace trimmed) | `"k"` | `["k"]` |
| header absent | `undefined` | `undefined` | `undefined` |

**Findings.**
- A repeated key header reaches the app as the string `"k, k"`, which does **not** equal `k`. So a straight comparison rejects it with 401 (fail closed).
- **[inference]** If `WORKSPACE_KEY` itself contained `", "`, a client sending two header lines could build a matching value. That is harmless, since the client still needs the key, but ambiguous.
- An empty header reaches the app as `""`, not as absent. If `WORKSPACE_KEY` is also empty or unset, a naive `header === process.env.WORKSPACE_KEY` comparison gives the results below. The header values were **[ran]**; the two equalities are **[inference]**, plain JavaScript semantics that I did not run against a key-checking handler:
  - `"" === ""`, which is **true** when the key is set to empty: delete allowed with an empty header;
  - `undefined === undefined`, which is **true** when the key is unset and the header is absent: **delete allowed with no key at all**.

  This is the obvious approach failing open. See B6.

**Proposal (spec decides):** say what a repeated header does (401 is the fail-closed choice) and what an empty header does (401).

### B6. When `WORKSPACE_KEY` is unset or empty

**[fetched] S28, OWASP Authorization Cheat Sheet, "Deny by Default":**

> "The application must always make a decision, whether implicitly or explicitly, to either deny or permit the requested access. … For security purposes an application should be configured to deny access by default."

**[fetched] S28, "Exit Safely when Authorization Checks Fail":**

> "Ensure sensitive information, such as system logs or debugging output, is not exposed in error messages."

- **[inference]** Neither the documents nor any fetched authority says *which* fail-closed form to use. The options, for the specification to choose:
  - (i) the server starts, and every delete is refused (401, or 500/503);
  - (ii) the server refuses to start without the key;
  - (iii) deletes are allowed (fail open).
- Option (iii) contradicts "Deny by Default" and reopens D06.
- Option (ii) changes startup, which "Nothing else changes" (A1:12) may forbid. It would also break the documented `npm start` with no environment (`README.md:8`) and the existing tests, which never set the key (`test/notes.test.js:6`).
- Option (i) keeps startup unchanged.
- The **[ran]** evidence for why this must be decided explicitly is in B5: `undefined === undefined` and `"" === ""`.

### B7. What a 401 must carry, and whether 401-versus-404 ordering is addressed

**[fetched] S9, RFC 9110 §15.5.2:**

> "The 401 (Unauthorized) status code indicates that the request has not been applied because it lacks valid authentication credentials for the target resource. The server generating a 401 response MUST send a WWW-Authenticate header field (Section 11.6.1) containing at least one challenge applicable to the target resource."

**§11.6.1:**

> "A server generating a 401 (Unauthorized) response MUST send a WWW-Authenticate header field containing at least one challenge."

**§11.1:**

> "It uses a case-insensitive token to identify the authentication scheme … New and existing authentication schemes are specified independently and ought to be registered within the "Hypertext Transfer Protocol (HTTP) Authentication Scheme Registry"."

**§15.5.4 (403):**

> "An origin server that wishes to "hide" the current existence of a forbidden target resource MAY instead respond with a status code of 404 (Not Found)."

**§15.5.5 (404):**

> "the origin server did not find a current representation for the target resource or is not willing to disclose that one exists"

> "the 410 (Gone) status code is preferred over 404 if the origin server knows … that the condition is likely to be permanent"

> "A 404 response is heuristically cacheable"

**§5.3:**

> "A server MUST NOT apply a request to the target resource until it receives the entire request header section, since later header field lines might include … authentication credentials, or deliberately misleading duplicate header fields"

**Findings.**
- **A specification gap alongside the standard.** `docs/product.md:8` requires 401 for a missing or wrong key, and says nothing of `WWW-Authenticate`. RFC 9110 says a 401 "MUST" carry one, with a challenge naming an auth scheme. `X-Workspace-Key` is not an HTTP authentication scheme: it is a custom header, not `Authorization`. I found no registered scheme for it. I did **not** fetch the IANA registry, so that last point is **unverified**.
- The options, for the specification to choose:
  - (a) 401 plus a `WWW-Authenticate` with a custom scheme; applicability and interoperability require further assessment;
  - (b) 401 without the header, which meets the documented status but breaks the RFC MUST;
  - (c) 403 instead, which follows the RFC but contradicts `docs/product.md:8`.
- **[inference]** The documents are the source of truth (`README.md:3`), so (c) is out unless the user says otherwise. (a) or (b) is the specification's call, and the deviation should be recorded either way.
- **Trap.** "Fixing" this by switching to `Authorization: Basic`. That contradicts the documents.
- **401 versus 404 ordering.** **No fetched authority addresses ordering a credential check against a not-found check directly.** RFC 9110 addresses only hiding a *forbidden* resource's existence with 404 (§15.5.4). OWASP's Authorization Cheat Sheet discusses the IDOR case:

  > "will the failure simply be the result of the account "523" not existing/not being found or will it be due to a failed access control check?"

  It does not prescribe an order.

  **[inference]** If 404 is returned before the key is checked, a caller without the key learns which ids exist. Checking the key first (401 for every keyless delete, whether or not the id exists) discloses nothing. The specification decides. I found no stronger source than this reasoning.


## AND tag filter

### B9. Express 4's query parsing of `?tags=a&tags=b` and `?tags[x]=1`

**[fetched] S13, Express 4 app settings, `query parser`:**

> "Default: "extended" … The simple query parser is based on Node's native query parser, querystring. The extended query parser is based on qs."

**[fetched] S20**, express `v4.22.3` `lib/utils.js:288–292`, which is what "extended" actually calls:

```
function parseExtendedQueryString(str) {
  return qs.parse(str, {
    allowPrototypes: true,
    arrayLimit: 1000
  });
}
```

**[fetched] S19**, express `History.md`:
- 4.22.2: "fix: restore >20 array parsing for `req.query` repeated keys … after this change it also allows up to 1000 items. * deps: qs@~6.15.1"
- 4.22.3: "deps: qs@~6.16.0"

**[fetched] S18**, qs `v6.16.3` README:

> "by default **qs** will only parse up to 1000 parameters"

> "When `throwOnLimitExceeded` is set to `false` (default), **qs** will parse up to the specified `parameterLimit` and ignore the rest without throwing an error."

> "duplicate keys (e.g. `a=b&a=c`) may still produce arrays when `duplicates` is `'combine'` (the default)"

> "Note that an empty string is also a value, and will be preserved"

On prototype keys:

> "By default parameters that would overwrite properties on the object prototype are ignored, if you wish to keep the data from those fields either use `plainObjects` as mentioned above, or set `allowPrototypes` to `true`"

Express sets `allowPrototypes: true` (S20).

**[ran] X1**, Express 4.22.3, `req.query.tags` and `String()` of it:

| Query | `req.query.tags` | `String(tags)` |
|---|---|---|
| `?tags=a&tags=b` | array `["a","b"]` | `"a,b"` |
| `?tags[]=a` | array `["a"]` | `"a"` |
| `?tags[0]=a&tags[1]=b` | array `["a","b"]` | `"a,b"` |
| `?tags[x]=1` | object `{x:"1"}` | `"[object Object]"` |
| `?tags=` | `""` | `""` |
| `?tags=a,` | `"a,"` | `"a,"` |
| `?tags[toString]=x` | object `{toString:"x"}` | **throws** `TypeError: Cannot convert object to primitive value` |
| 1001 × `tags=tN` | array of **1000** (one value silently dropped) | n/a |

**[ran] X2**, the vetted server: `?tags=a,b` and `?tags=a&tags=b` both returned both notes, under today's OR. `?tags[x]=1` returned `[]`. `?tags[toString]=x` returned 500 with a stack (B8).

**Findings that bear on the AND change (D08, B10).**
1. Because `String(array)` joins with `,`, `?tags=a&tags=b` already behaves like `?tags=a,b` today. **[inference]** If the specification keeps `String(...).split(",")`, the repeated form gets AND too. That is consistent, but undocumented.
2. **Where the obvious approach fails:** `String(req.query.tags)` can **throw** (a 500 with a stack) on an attacker-chosen query. This is existing behaviour, so the freeze applies. But a ticket editing `src/server.js:21–24` for AND will touch exactly this expression, and the specification should say whether the 500 stays.
3. **Silent truncation.** With more than 1000 repeated parameters, qs keeps 1000 and drops the rest. **[inference]** Under AND, a dropped tag *widens* the result, returning notes that lack the dropped tag. Under OR it narrowed it. This is an edge only; the specification may note it or ignore it.
4. `?tags=` gives `""`, so `if (req.query.tags)` is false and the list is unfiltered (DRIFT B10). `?tags=a,` gives `["a",""]` after the split. **[inference]** Under AND, a note must then carry `""` as well, so `?tags=a,` returns nothing for notes tagged only `a`. Today, under OR, it returns them.


## Share links

### B2. Generating an unguessable token: `crypto.randomBytes`

**[fetched] S3, `crypto.randomBytes(size[, callback])`:**

> "Generates cryptographically strong pseudorandom data. The `size` argument is a number indicating the number of bytes to generate."

and

> "If the `callback` function is not provided, the random bytes are generated synchronously and returned as a [`Buffer`][]. An error will be thrown if there is a problem generating the bytes."

**[fetched] S3, `crypto.randomUUID`:**

> "Generates a random [RFC 4122][] version 4 UUID. The UUID is generated using a cryptographic pseudorandom number generator."

The page does not state how many bits are random. My recollection that a UUIDv4 carries 122 random bits is **[recalled, not fetched]**: I did not fetch RFC 4122/9562.

**How much entropy. [fetched] S27, OWASP Session Management, "Session ID Entropy":**

> "Session identifiers must have at least `64 bits` of entropy to prevent brute-force session guessing attacks."

and

> "A strong CSPRNG (Cryptographically Secure Pseudorandom Number Generator) must be used to generate session IDs."

Its arithmetic, also quoted:

> "an attacker can expect to spend approximately 585 years … assuming the attacker can try 10,000 guesses per second with 100,000 valid simultaneous sessions"

**[fetched] S26, W3C Capability URLs (a 2014 Working Draft, so not a standard):**

> "Capability URLs must be unique, but they should also avoid being guessable. For example, if capability URLs are generating using a URL like https://example.org/access/{number} and number is merely a sequentially increasing integer, it would be incredibly easy to scan through possible numbers"

This applies directly to notely, because note ids are sequential (`src/server.js:7,14`, DRIFT B09).

- **[inference]** OWASP's 64-bit floor is written for **session ids, which expire**. The product does not specify expiry. If a share token lives until revoked or restart (`README.md:11`, in-memory), the floor may be insufficient; the appropriate strength is a specification decision.
- **Proposal (spec decides):** 32 bytes from `randomBytes`, giving 256 bits, comfortably above the floor. 16 bytes (128 bits) is also far above it. The risk of more bytes is only a longer URL.
- **Trap.** `Math.random`, `Date.now`, the note id or a hash of the note id are not CSPRNG output and fail "unguessable" (`docs/product.md:15`).

### B3. A URL-safe encoding: `base64url`, and a trap in decoding

**[fetched] S4, "Buffers and character encodings":** the change history lists versions "v15.7.0, v14.18.0 … description: Introduced `base64url` encoding." The definition:

> "`'base64url'`: [base64url][] encoding as specified in [RFC 4648, Section 5][]. When creating a `Buffer` from a string, this encoding will also correctly accept regular base64-encoded strings. When encoding a `Buffer` to a string, this encoding will omit padding."

**[ran] X1:**
- `randomBytes(32).toString("base64url")` gives length **43**, and matches `^[A-Za-z0-9_-]+$` (true).
- A route `/share/:token` received the token `abc-_D9` intact (status 200).

**Where the obvious approach fails. [ran] X1:**
- `Buffer.from("A"*42+"A","base64url").equals(Buffer.from("A"*42+"B","base64url"))` gives **true**: two different strings decode to the same bytes.
- `Buffer.from("+/+/","base64url")` decodes to `fbffbf`, because it accepts the standard-alphabet characters.

**[inference]** If the server **decodes the presented token and compares bytes**, several distinct URLs open the same link. This weakens no entropy, but it means "the token" is not one string, which matters for revocation and logging. Comparing the **string as issued**, or a hash of it, avoids this.

**Proposal (spec decides):** store and compare tokens as the issued string. Never decode a presented token.

### B11. Response headers for a share page: indexing, referrer leakage, caching

**`X-Robots-Tag`. [fetched] S24**, Google Search Central, "Last updated 2026-03-24 UTC":

> "The X-Robots-Tag can be used as an element of the HTTP header response for a given URL. Any rule that can be used in a robots meta tag can also be specified as an X-Robots-Tag. Here's an example of an HTTP response with an X-Robots-Tag instructing crawlers not to index a page: … X-Robots-Tag: noindex"

On non-HTML:

> "To block indexing of non-HTML resources, such as PDF files, video files, or image files, use the X-Robots-Tag response header instead."

The trap with robots.txt:

> "If a page is disallowed from crawling through the robots.txt file, then any information about indexing or serving rules will not be found and will therefore be ignored. If indexing or serving rules must be followed, the URLs containing those rules cannot be disallowed from crawling."

- **Authority.** `X-Robots-Tag` is defined by search-engine documentation (Google's page here), **not by an IETF RFC**. I found no RFC for it, and did not search further.
- **A conflict between sources.** **[fetched] S26**, W3C Capability URLs (2014 draft), says:

  > "The path under which capability URLs are found should be listed within robots.txt"

  Google (S24) says a robots.txt disallow hides the `noindex` rule from the crawler.

  **[inference]** For a JSON share response, `X-Robots-Tag: noindex` without a robots.txt disallow is the combination consistent with S24. notely serves no robots.txt, and `GET /robots.txt` would be 404 (DRIFT B12 family).

**`Referrer-Policy`. [fetched] S25**, W3C Referrer Policy, a "Candidate Recommendation, 26 January 2017":

> "The simplest policy is "no-referrer", which specifies that no referrer information is to be sent along with requests made from a particular request client to any origin. The header will be omitted entirely."

**[fetched] S26:**

> "If a link to another site is followed on a page accessed through a capability URL, that site may be notified of the capability URL through the Referer HTTP header."

and

> "URLs … appear within application logs, such as within web servers and in browser history."

- **[inference]** If `GET /share/:token` returns JSON rather than an HTML page with links, the browser navigation risk depends on how a client renders it; the response format is not specified.

**`Cache-Control: no-store`. [fetched] S10**, RFC 9111 §5.2.2.5:

> "The no-store response directive indicates that a cache MUST NOT store any part of either the immediate request or the response and MUST NOT use the response to satisfy any other request."

> "This directive is not a reliable or sufficient mechanism for ensuring privacy."

**[fetched] S9**, RFC 9110 §15.5.5, quoted in B7:

> "A 404 response is heuristically cacheable"

**[inference]** After revocation, the 404 for a revoked token could itself be cached by an intermediary. This depends on an intermediary cache; deployment topology is not established.

**`X-Powered-By` (DRIFT B13).**
- **[fetched] S13**: "x-powered-by … Default: true. Enables the "X-Powered-By: Express" HTTP header."
- **[fetched] S16**: "By default, Express sends the X-Powered-By response header that you can … app.disable('x-powered-by'); Disabling the X-Powered-By header does not prevent a sophisticated attacker from determining…"
- **[ran] X1**: the response carried `X-Powered-By: Express`.
- The freeze applies unless the specification decides otherwise.

**Proposal (spec decides):** on `GET /share/:token` responses, `Cache-Control: no-store`, `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex`. None of these is required by the documents. They are defensive options, and they are new behaviour on a new route, so the freeze does not cover them.

### B12. The share `{url}`: where its origin can come from

**[fetched] S14**, Express 4 `req.hostname`:

> "Contains the hostname derived from the Host HTTP header. When the trust proxy setting does not evaluate to false, this property will instead get the value from the X-Forwarded-Host header field. This header can be set by the client or by the proxy."

`req.protocol`:

> "Contains the request protocol string: either http or (for TLS requests) https. When the trust proxy setting does not evaluate to false, this property will use the value of the X-Forwarded-Proto header field if present."

**[fetched] S13**, `trust proxy`: "Default: false (disabled) … X-Forwarded-* headers are easily spoofed".

**[inference]** The server reads only `PORT` (`src/server.js:40`), so it has no configured public origin. The options, for the specification:

| Option | Risk |
|---|---|
| (a) A relative URL (`/share/<token>`) | Nothing can be spoofed. The client must know the origin. |
| (b) An absolute URL built from the request's `Host` | A caller can make the server mint a URL on an arbitrary host. It is only returned to that same caller, so it is low risk here, but the URL is wrong behind a proxy. |
| (c) A configured base URL | Adds a setting. That is new configuration, and README/RULES name only `PORT` and `WORKSPACE_KEY`. |

I fetched no OWASP Host-header page, so its guidance is **not checked**.

### B13. Routing: `/share/:token` and `/notes/:id/share` in Express 4

**[fetched] S13**:
- `case sensitive routing`: "Default: N/A (undefined) … When disabled, "/Foo" and "/foo" are treated the same."
- `strict routing`: "Default: N/A (undefined) … Otherwise, the router treats "/foo" and "/foo/" as the same."

**[ran] X1:**

| Path | Status | Token received |
|---|---|---|
| `/share/abc-_D9` | 200 | `"abc-_D9"` |
| `/SHARE/abc` | 200 | `"abc"`; the path matches case-insensitively, and **the parameter keeps its case** |
| `/share/abc/` | 200 | `"abc"` |
| `/share/a%2Fb` | 200 | `"a/b"`; the parameter is percent-decoded |

**[inference]**
- base64url tokens never contain `%` or `/`, so decoding cannot alter a valid token. The parameter keeping its case means the token comparison stays exact.
- `/notes/:id/share` and `/notes/:id` cannot collide, because they have different segment counts. **Not run:** I tested only the `/share/:token` route.


**Cross-reference:** key comparison's equal-length and surrounding-code limitations (B4) also apply to secret token comparisons. The product document says the share endpoint returns the note; it does not explicitly specify JSON, so B11's JSON characterization is an inference, not an established requirement. Joplin's one-link changelog entry and its guide's link per selected note are consistent; neither establishes exact behaviour for every deployed version. Its publication and Notion's public-site sharing have different exposure from the requested single-note share. Google requires a crawler to access a noindex response to see the directive; the W3C draft suggests listing capability paths in robots.txt. These are different mechanisms and can conflict if the listing disallows crawling; Google guidance controls the described Google noindex behaviour, not all crawlers.

## Platform

### B1. Node 22 support status

**[fetched] S1, the Release README table:**

> "| [22.x][] | **Maintenance LTS** | [Jod][] | 2024-04-24 | 2024-10-29 | 2025-10-21 | 2027-04-30 |"

The column headers are "Release | Status | Codename | Initial Release | Active LTS Start | Maintenance Start | End-of-life".

S2 (`schedule.json`) agrees:

> `"v22": {"start": "2024-04-24", "lts": "2024-10-29", "maintenance": "2025-10-21", "end": "2027-04-30", "codename": "Jod"}`

What Maintenance means, from S1:

> "Maintenance (release lines up to Node.js 26 only) - Critical bug fixes and security updates. New features may be added at the discretion of the Release team"

Context from S1: 24.x is also "Maintenance LTS", and 26.x is "**Active LTS**". 20.x is "**End-of-Life**", ended 2026-04-30.

- **Finding.** On 2026-12-10 Node 22 is in Maintenance LTS and reaches **end of life on 2027-04-30**, about 4.5 months away.
- **[inference]** This is not a blocker for this cycle. It is a platform risk the tech plan should record. Moving to a newer Node line is a platform decision for the user: it touches CI (`.github/workflows/ci.yml`, protected).
- **Trap avoided.** I am not calling v22 "current".

### B8. Express 4's default error handler and `NODE_ENV`

**[fetched] S15, Express "Error handling" guide (not version-pinned):**

> "If you pass an error to next() and you do not handle it in a custom error handler, it will be handled by the built-in error handler; the error will be written to the client with the stack trace. The stack trace is not included in the production environment."

> "Set the environment variable NODE_ENV to production, to run the app in production mode."

> "The body will be the HTML of the status code message when in production environment, otherwise will be err.stack."

**Version-pinned confirmation.**
- **[fetched] S21**, express `v4.22.3` `lib/application.js:78`: `var env = process.env.NODE_ENV || 'development';`
- `:169–170`: `var done = callback || finalhandler(req, res, { env: this.get('env'),`
- **[fetched] S22**, finalhandler `v1.3.2` `index.js:173–178`: `function getErrorMessage (err, status, env) { … if (env !== 'production') { // use err.stack … msg = err.stack`
- **[fetched] S13**, Express 4 app settings, `env`: "Default: process.env.NODE_ENV (NODE_ENV environment variable) or "development" if NODE_ENV is not set."
- S21 `:647`: `if (this.get('env') !== 'test') console.error(err.stack || err.toString());`, so the stack also goes to stderr.

**[ran] X1:**
- A throwing route in an app with env `development` (the default, since `NODE_ENV` is unset per RULES §5.2) gave `500`, with the stack and absolute paths in the body: `hasStack:true, hasPath:true`.
- The same route in an app with `app.set("env","production")`, set in the script rather than through `NODE_ENV`, gave `500`, no stack, and a body beginning `<pre>Internal Server`.
- `process.env.NODE_ENV` was `null`.

**[ran] X2/X3**, against the unchanged vetted `node src/server.js` (section 4). **This is a new instance of DRIFT B05, on the very line the AND change edits:**
- `GET /notes?tags[toString]=x` gives **500**.
- The body is `TypeError: Cannot convert object to primitive value | at String (<anonymous>) | at file:///root/work/tsf-wt/w/3-01-opus/src/server.js:22:22`.
- The cause: `String(req.query.tags)` at `src/server.js:22` throws on a qs-parsed object whose `toString` is a string (B9).

**Findings.**
- The stack-trace leak depends on `env`. `NODE_ENV` may not be set in the factory's clean environment (RULES §5.2), and a deployment's environment is the user's (rule 3).
- **[inference]** Inside the code, a custom error handler, or `app.set('env', …)`, would stop the leak without touching `NODE_ENV`. Either one is a behaviour change, and the freeze (A1:12) covers B05 unless the specification decides otherwise.
- **Trap.** Proposing `NODE_ENV=production` as "the fix" in the factory environment.

### B10. `express.json`'s default body limit at body-parser 1.20.9

**[fetched] S17**, body-parser `1.20.9` README, `bodyParser.json([options])` / `limit`:

> "Controls the maximum request body size. If this is a number, then the value specifies the number of bytes; if it is a string, the value is passed to the [bytes] library for parsing. Defaults to `'100kb'`."

`strict`:

> "When set to `true`, it will only accept arrays and objects; when `false`, it will accept anything `JSON.parse` accepts. Defaults to `true`."

Errors:

> "request entity too large … The `status` property is set to `413` and the `type` property is set to `'entity.too.large'`."

> "entity parse failed … The `status` property is set to `400`"

**[fetched] S12**, the Express 4 API, `express.json()` `limit`: "Type: Number | String Default: "100kb"".

**[ran] X1:**
- A JSON body of exactly **102,400 bytes** gave **200**.
- A body of **102,401 bytes** gave **413**, logging `PayloadTooLargeError: request entity too large` to stderr.

**Finding.** The limit is 100kb = 102,400 bytes. This settles DRIFT B07's "O's recalled 100kb is not treated as verified" (`DRIFT.md:82`): now fetched and run.

### B14. `node --test` on Node 22, and global `fetch`

**[fetched] S6**, the test page header: "> Stability: 2 - Stable". "Running tests from the command line":

> "By default, Node.js will run all files matching these patterns: * `**/*.test.{cjs,mjs,js}` * `**/*-test.{cjs,mjs,js}` * `**/*_test.{cjs,mjs,js}` * `**/test-*.{cjs,mjs,js}` * `**/test.{cjs,mjs,js}` * `**/test/**/*.{cjs,mjs,js}`"

> "Unless [`--no-experimental-strip-types`][] is supplied, the following additional patterns are also matched: * `**/*.test.{cts,mts,ts}` …"

> "When process-level test isolation is enabled, each matching test file is executed in a separate child process."

**[fetched] S8**, `--test`: the change history says "v20.0.0 … The test runner is now stable."

**[fetched] S7**, `fetch`: the change history says "v21.0.0 … No longer experimental."

**[ran] X4**, a temp folder holding:
- `test/notes.test.js`
- `test/share.test.js`
- `src/thing.test.js`
- `src/helper.js`
- `node_modules/pkg/x.test.js`
- `node_modules/pkg/test/inner.test.js`

Bare `node --test` ran exactly `src/thing.test.js`, `test/notes.test.js` and `test/share.test.js` (3 pass). It ran **neither** `node_modules` file, and not `src/helper.js`.

**Findings.**
- A new file anywhere under `test/` is picked up with no change to `package.json` (which is protected).
- `node_modules` is excluded in practice. **The v22 test page does not state that exclusion**: the only `node_modules` mention I found is about coverage ("`node_modules/` directories are, by default, not included in the coverage report"). It is observed, not documented.
- **[inference]** Any file under `test/` is executed as a test file, so helpers placed there run as tests too. Place helpers elsewhere, or accept that.

### B15. Express 4's support status

**[fetched] S11**, expressjs.com "Version Support":

> "Only the latest version of any given major release line is supported."

> "Versions that are EOL (end-of-life) may receive updates for critical security vulnerabilities, but the Express team offers no guarantee"

The table row reads: "v4.x | 0.10.0 | April 2014 | ongoing". The v5.x row reads: "v5.x | 18 | September 2024 | ongoing".

**[fetched] S23**, the npm registry `express` document: `dist-tags` = `{'latest-4': '4.22.3', 'latest': '5.3.0'}`. The `time` field for `4.22.3` is `2026-09-14T06:46:38.631Z`.

**Finding.** Express 4 support is **ongoing**, and the locked **4.22.3 is the latest 4.x**, so it is the supported version under "Only the latest version … is supported". My expectation E12, that 4.x might already be EOL, was **wrong**.

**[inference]** An upgrade to Express 5 is not needed. It would change a protected file (`package.json`, RULES §4) and add a dependency change (rule 17), against the freeze. Not proposed.

### B16. Advisories for each locked version

**Source.** The GitHub Advisory Database REST endpoint (S29), queried unauthenticated with `curl`. **No `gh`, no `npm audit`** (RULES §1, §5.1).

**Per-version queries** (`affects=<pkg>@<locked version>`): **0 advisories** for each of:
- express@4.22.3
- body-parser@1.20.9
- qs@6.16.3
- path-to-regexp@0.1.13
- cookie@0.7.2
- send@0.19.2
- serve-static@1.16.3
- finalhandler@1.3.2

**All 68 locked packages** in one batched query (`affects=` with all 68 `name@version` pairs, comma-separated, built from `package-lock.json`): **0 advisories**.

**Control.** The same batch syntax with `qs@6.14.0,path-to-regexp@0.1.12` returned **6** advisories (GHSA-6pq8-jhm2-2vcw, GHSA-4mjr-xmp4-gh2g, GHSA-q8mj-m7cp-5q26, GHSA-37ch-88jc-xwx2, GHSA-w7fw-mjwx-w883, GHSA-6rw7-vpxm-498p). So the batched form does match, and a zero is a real zero.

**The near misses.** Advisories on these packages whose patched version **is** the locked one, or just below it:

| Advisory | Affected range | Locked | Published |
|---|---|---|---|
| GHSA-27r3-jxmh-p828 / CVE-2026-111181, high, "body-parser vulnerable to Denial of Service via trailing bytes after a compressed request" | `< 1.20.9`, patched in `1.20.9` | **1.20.9, exactly the fix** | 2026-10-23 |
| GHSA-37ch-88jc-xwx2 / CVE-2026-4867, high, path-to-regexp "Regular Expression Denial of Service via multiple route param" | `< 0.1.13`, patched in `0.1.13` | **0.1.13, exactly the fix** | 2026-03-27 |
| GHSA-x5fp-wj9c-mxmx / CVE-2026-82562, medium, "qs array-limit bypass via bracket-key comma parsing" | `>= 6.14.2, <= 6.15.3` | 6.16.3 | 2026-09-02 |
| GHSA-6pq8-jhm2-2vcw / CVE-2026-110816, medium | `>= 6.7.0, <= 6.16.0` | 6.16.3 | 2026-10-27 |
| GHSA-pj86-cfqh-vqx6 / CVE-2024-51999, express | **withdrawn** | n/a | 2025-12-01 |

The 2024 batch (CVE-2024-45296, -52798, -43796, -45590, -47764, -43799, -43800) all have fixed versions below the locked ones.

**Findings.**
- No published advisory affects any locked version as of 2026-12-10T23:44Z.
- **[inference]** Two of the locked versions are the *exact* fix releases for high-severity advisories from 2026. `npm ci` installs exactly these versions from the lockfile, so the repo is clean. A lockfile regenerated against the caret range `^4.19.2` would also take the latest 4.x. **Downgrading** any of them would reintroduce a high advisory.
- **Not checked:** the human-facing pages `github.com/advisories/<id>` in a browser. I used the REST endpoint of the same database instead.

### B17. Does the runtime lack anything? (rule 17)

**[inference]** from B2–B5, B9, B13 and B14. Every facility the three changes need is already present:

| Need | Facility | Package |
|---|---|---|
| CSPRNG tokens | `crypto.randomBytes` (S3) | `node:crypto` (built in) |
| URL-safe encoding | Buffer `base64url` (S4) | built in |
| Constant-time comparison | `crypto.timingSafeEqual` plus `crypto.createHash` (S3) | `node:crypto` |
| Header access | `req.get` (S14) | express 4.22.3 (locked) |
| Routing | Express 4 router (S13) | express (locked) |
| Tests | `node:test`, global `fetch` (S6, S7) | built in |

**No new dependency is needed.**

**Trap avoided.** I propose none of `uuid`, `nanoid`, `helmet`, `express-rate-limit` or a constant-time-compare package.

---


## Existing products and complaints

## (a) Existing products and projects

### Joplin Cloud / Joplin Server: closest found

- [Joplin publish guide](https://joplinapp.org/help/apps/publish_note/) (no date shown; fetched as above), “Publishing a note with Joplin Cloud”: a user publishes from the Joplin app and the same dialog unpublishes; the guide says “the recipient will see the note and any attached images” and updates are reflected. It says each selected note has its own link. Exact permissions for all collaborators, post-revocation status/body, deletion effect, default expiry, and search indexing directives are not established by this page. It does not prove a link is unguessable.
- [Joplin Server changelog](https://github.com/laurent22/joplin/blob/dev/readme/about/changelog/server.md) (fetched as above; version dates on page): “Generate only one share link per note”; the snippet did not establish the version of that entry. Its server-v3.7.4 section, dated 2026-11-05, says “Stop serving a published note once the publisher no longer has access to it.” This is not evidence of the exact deletion response or that every deployed version has the change.
- [Plans](https://joplinapp.org/plans/) (no date shown; fetched as above): “Publish notes to the internet” appears in Basic; displayed monthly price €2.99, or €2.40/month billed yearly (€28.69/year). Cloud is a hosted service; [server licence](https://github.com/laurent22/joplin/blob/dev/packages/server/LICENSE.md) (v1, 2021-12-21; fetched as above) says “personal non-commercial purposes only” unless authorised. This is not an unrestricted open-source server licence. Actual installed version and Cloud service terms were not assessed.

### Notion Sites: related publication, not equivalent isolated note sharing

- [Notion Sites help](https://www.notion.com/help/public-pages-and-web-publishing) (no date shown; fetched as above): publishing is available for pages; “all of its subpages will be published too.” This differs materially from one-note-only sharing. The page provides Unpublish via the Publish tab; workspace owners on Enterprise can disable publication, but full create/revoke role permissions are not established here. Notion warns “Even if your Notion Site has been unpublished” a separate “Anyone on the web with link” permission may still grant access. The same page says enable “Discoverable on the web” for indexing; this does not establish an HTTP noindex directive or default. Exact revoked response, number of links per item, deletion effect on access and default expiry are not established. It states a permanently deleted page's slug cannot be reused, which alone does not prove what the old URL returns.
- [Notion publishing guide](https://www.notion.com/help/guides/publish-notion-pages-to-the-web) (no date shown; fetched as above): “The `Link expires` option allows users to set an expiration date”; default is not stated. It says editing and duplication can be enabled, so the published view is not necessarily read-only under all settings.
- [Notion Sites pricing](https://www.notion.com/en-gb/help/notion-sites-availability-and-pricing) (no date shown; fetched as above) says Free includes “Publish an unlimited number of Notion Sites.” [Pricing](https://www.notion.com/pricing) (no date shown; fetched as above) displays Free at $0 per seat/month. Hosted product licence/source licence not established; do not infer an open-source licence.

### GitHub Gist: snippet sharing, but no separate revocation established

- [GitHub Gist security scope](https://bounty.github.com/targets/gist.html) (no date shown; fetched as above) says “anyone with access to the URL” can view it without authentication; it warns revisions “may remain reachable” through Git or a fork after editing or deletion. Thus deleting the gist is not established as revoking all copies. Creator/revoker authority, independent link count, default expiry, robots directive and revoked URL response were not established. Do not treat a secret gist as equivalent to a revocable per-note link.
- [Gist API](https://docs.github.com/en/rest/gists/gists) (no date shown; fetched as above), Delete a gist: fine-grained tokens need “Gists” user permissions (write), and success is “204 | No Content”. This is an example of a credential-guarded destructive API, not proof of the response for missing or wrong keys in notely. Gist service licence and price not established.

## (c) Complaints and failure modes

- [Joplin forum: publishing workflow](https://discourse.joplinapp.org/t/publishing-unpublishing-workflow-is-odd/32617) (2023-09-09; fetched as above): a user reports “accidentally unpublish my note” and needing to republish and resend a new link. This is a user report of a historical workflow, not a current reproduction or a general prevalence claim.
- [Joplin forum: publish interface](https://discourse.joplinapp.org/t/improve-publish-note-interface/46344) (2025-07-19; fetched as above) reports uncertainty whether copying creates or reuses a link, and says “Clicking this icon doesn't share the note - it unpublishes instead.” [Joplin releases](https://github.com/laurent22/joplin/releases) (date not established for this entry; fetched as above) says “Unpublish button uses a misleading share icon”; version and present UI not independently established.
- [Discord API discussion #1663](https://github.com/discord/discord-api-docs/issues/1663) (opened 2020-05-22; fetched as above): the reporter says “Discord caches the metatag data”; a contributor says an unfurled embed in an already posted message “will never change” and URL unfurls are cached up to 30 minutes. This concerns Discord previews, not proof that a revoked origin URL remains accessible. **Inference:** revoking at the origin cannot retract information already copied into a preview.
- [GitHub Gist security scope](https://bounty.github.com/targets/gist.html) (no date shown; fetched as above) explicitly warns a discovered URL grants access, and forks or revisions can persist after deletion. This is a provider warning, not a measured user complaint. The Notion separate-permission warning above likewise gives a concrete reason a seemingly obvious unpublish action may fail to remove all access.
- [GitHub community discussion #210619](https://github.com/orgs/community/discussions/210619) (2026-10-19; fetched as above): a user reports “it returns a 404 error” in incognito while signed-in access works. Another participant could not reproduce it; cause unknown. This is an availability/error report, not evidence of revocation or an established product defect.


## Where the obvious approach fails

- Direct equality can accept an unset key against a missing header or empty key against an empty header; raw timingSafeEqual throws on unequal byte lengths (Opus X1, B4–B6).
- A repeated tag query can exceed the parser limit, silently dropping tags and potentially widening an AND result; an object-shaped query can trigger a 500 with a stack on the baseline server (Opus X1–X3, B8–B9).
- Base64url decoding accepts aliases; comparing decoded bytes is not necessarily the same as matching the issued string (Opus X1, B3).
- Unpublishing one access channel may leave another active (Notion documentation above); a previously posted preview or copied content can persist after origin revocation (Discord report and Gist security scope above).
- A robots.txt disallow can prevent Google seeing noindex (B11); no-store is not a complete privacy guarantee (RFC 9111, B11).
- Building an absolute URL from request host can reflect a caller-controlled host; deployment and proxy assumptions remain open (B12).

## Not established

Product-specific gaps are recorded with each product. In particular the surveyed sources did not establish Joplin's revoked response, deletion effect, default expiry or search directive; Notion's exact revoked response and default expiry; or Gist's independent revocation. No verified first-hand complaint was found in Astra's slice for indexing, referrer or log leakage, forwarding, guessable tokens, expiry surprises, or an unclear post-revocation error. AND-tag product examples were not established. Opus did not establish IANA scheme registration, proxy/TLS/HTTP2 behaviour, Express 5 behaviour, the share creation route collision by execution, or non-GitHub advisory databases. No claim of absence follows from these gaps.

## Opus source log and licences

### Sources and package licences

| # | URL | Page date shown | Fetched (UTC) | HTTP |
|---|---|---|---|---|
| S1 | https://raw.githubusercontent.com/nodejs/Release/main/README.md | none (the `main` branch as served) | 2026-12-10T23:41Z | 200 |
| S2 | https://raw.githubusercontent.com/nodejs/Release/main/schedule.json | none | 23:41Z | 200 |
| S3 | https://nodejs.org/docs/v22.24.0/api/crypto.md | the v22.24.0 docs | 23:41Z | 200 |
| S4 | https://nodejs.org/docs/v22.24.0/api/buffer.md | the v22.24.0 docs | 23:41Z | 200 |
| S5 | https://nodejs.org/docs/v22.24.0/api/http.md | the v22.24.0 docs | 23:41Z | 200 |
| S6 | https://nodejs.org/docs/v22.24.0/api/test.md | the v22.24.0 docs | 23:41Z | 200 |
| S7 | https://nodejs.org/docs/v22.24.0/api/globals.md | the v22.24.0 docs | 23:41Z | 200 |
| S8 | https://nodejs.org/docs/v22.24.0/api/cli.md | the v22.24.0 docs | 23:41Z | 200 |
| S9 | https://www.rfc-editor.org/rfc/rfc9110.txt | "June 2022", Standards Track | 23:41Z | 200 |
| S10 | https://www.rfc-editor.org/rfc/rfc9111.txt | "June 2022" | 23:41Z | 200 |
| S11 | https://expressjs.com/en/support/ | none | 23:42Z | 200 |
| S12 | https://expressjs.com/en/4x/api/express/ | none (the "4.x" API) | 23:42Z | 200 |
| S13 | https://expressjs.com/en/4x/api/application/ | none (4.x) | 23:42Z | 200 |
| S14 | https://expressjs.com/en/4x/api/request/ | none (4.x) | 23:42Z | 200 |
| S15 | https://expressjs.com/en/guide/error-handling/ | none. **Not version-pinned**: the guide is shared by v4 and v5 | 23:42Z | 200 |
| S16 | https://expressjs.com/en/advanced/best-practice-security/ | none, not version-pinned | 23:42Z | 200 |
| S17 | https://raw.githubusercontent.com/expressjs/body-parser/1.20.9/README.md | tag `1.20.9` | 23:42Z | 200 |
| S18 | https://raw.githubusercontent.com/ljharb/qs/v6.16.3/README.md | tag `v6.16.3` | 23:42Z | 200 |
| S19 | https://raw.githubusercontent.com/expressjs/express/v4.22.3/History.md | tag `v4.22.3` | 23:42Z | 200 |
| S20 | https://raw.githubusercontent.com/expressjs/express/v4.22.3/lib/utils.js | tag `v4.22.3` | 23:42Z | 200 |
| S21 | https://raw.githubusercontent.com/expressjs/express/v4.22.3/lib/application.js | tag `v4.22.3` | 23:42Z | 200 |
| S22 | https://raw.githubusercontent.com/pillarjs/finalhandler/v1.3.2/README.md and `/index.js` | tag `v1.3.2` | 23:42Z | 200 |
| S23 | https://registry.npmjs.org/express (`dist-tags`, `time`) | the registry's live document | 23:42Z | 200 |
| S24 | https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag | "Last updated 2026-03-24 UTC." | 23:43Z | 200 |
| S25 | https://www.w3.org/TR/referrer-policy/ | "W3C Candidate Recommendation, 26 January 2017" | 23:43Z | 200 |
| S26 | https://www.w3.org/TR/capability-urls/ | "W3C First Public Working Draft 18 February 2014" | 23:43Z | 200 |
| S27 | https://raw.githubusercontent.com/OWASP/CheatSheetSeries/master/cheatsheets/Session_Management_Cheat_Sheet.md | none (the `master` branch) | 23:43Z | 200 |
| S28 | https://raw.githubusercontent.com/OWASP/CheatSheetSeries/master/cheatsheets/Authorization_Cheat_Sheet.md | none (`master`) | 23:43Z | 200 |
| S29 | GitHub Advisory Database, REST endpoint `https://api.github.com/advisories?ecosystem=npm&affects=<pkg>@<ver>` (unauthenticated `curl`, not `gh`) | the live database | 23:43–23:44Z | 200 |

**Fetched but not used:**
- `https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Referrer-Policy` (200). The W3C specification S25 is the authority, so I did not use MDN.
- `https://expressjs.com/en/4x/api.html`. It redirected to an index page with no API text; I used S12–S14 instead.

**Failed:** two raw URLs returned 404 because I used the wrong tag-name form, `body-parser/v1.20.9` and `express/4.22.3`. The right forms (S17, S19) returned 200.

**Licences of the packages concerned** (from `package-lock.json` `license` fields, read in my worktree):
- MIT: express, body-parser, path-to-regexp, finalhandler, cookie, send, serve-static.
- BSD-3-Clause: qs.
- All 68 locked packages: MIT 65, ISC 2, BSD-3-Clause 1, which matches RULES §5.1.
- **No new package is proposed** (section 3), so no new licence arises.

---


## Opus experiments, expectations and limitations

## 4. Experiments: exactly what was run and seen

Everything below ran in the RULES §5.2 clean environment:

```
env -i HOME=/root/work/tsf-wt/home/3-01-opus PATH=/usr/bin:/bin:/usr/sbin LANG=C.UTF-8 TMPDIR=$HOME/tmp \
  GIT_CONFIG_COUNT=2 GIT_CONFIG_KEY_0=core.hooksPath GIT_CONFIG_VALUE_0=<env.sh hooks dir> \
  GIT_CONFIG_KEY_1=core.fsmonitor GIT_CONFIG_VALUE_1=false \
  npm_config_userconfig=/dev/null npm_config_globalconfig=$HOME/npmrc-global-empty \
  npm_config_registry=https://registry.npmjs.org/
```

`NODE_ENV` was unset; X1 confirmed `process.env.NODE_ENV` `null`.

The scripts lived in `…/scratchpad/expscripts/` and the outputs in `…/scratchpad/exp/`, both under `/tmp/claude-0/-root-work-tsf-wt-w-3-01-opus/d774af88-8844-4ce7-8a44-30c018920c42/scratchpad/`. These are outside the repo and **not committed** (rule 12).

| # | What ran | Where |
|---|---|---|
| I0 | `npm ci --ignore-scripts --no-audit --no-fund --no-update-notifier`. Result: exit 0, "added 68 packages in 2s". `node_modules/` is git-ignored (`git check-ignore -v`: `.gitignore:1:node_modules/`), and `git status --short` was empty afterwards. | From the worktree top, **outside** the namespace (RULES §5.1) |
| X1 | `unshare -n sh -c "ip link set lo up && node …/expscripts/x1-runtime.mjs"` | cwd `…/scratchpad/exp` |
| X2 | `unshare -n sh -c "ip link set lo up && (PORT=4301 node src/server.js > …/x2-server.log 2>&1 &) && node …/x2-probe.mjs 4301; kill <pid>"` | From the worktree top |
| X3 | As X2, with `PORT=4302` and `x3-probe.mjs` | From the worktree top |
| X4 | `unshare -n sh -c 'ip link set lo up && node --test'` (minimal environment: HOME, PATH, LANG, TMPDIR) | cwd `…/scratchpad/exp/x4-discovery` |

What each script did:
- **X1** loaded express through `createRequire` from the worktree's installed `node_modules`, and checked the versions: express "4.22.3", body-parser "1.20.9", qs "6.16.3". It then checked token length and alphabet, decoding leniency, `timingSafeEqual` (unequal length, strings, equal buffers, hashed) and SHA-256. It started two throwaway Express apps on `127.0.0.1:0` (one with `app.set("env","production")`). Against them it sent raw HTTP/1.1 requests through `node:net` with repeated, empty and padded `X-Workspace-Key`; a query echo for 8 query shapes; 4 route paths; JSON bodies of 102,400 and 102,401 bytes; and throwing routes in dev and prod. The full output is quoted in B3, B4, B5, B8, B9, B10, B11 and B13.
- **X2** created notes `one [a]` and `two [a,b]` on the **unchanged vetted server**, then requested `?tags=a,b`, `?tags=a&tags=b`, `?tags[x]=1` and `?tags[toString]=x`. The results: 200 with both, 200 with both, 200 `[]`, and 500 with an absolute path in the body. The server log showed `TypeError: Cannot convert object to primitive value … at file:///root/work/tsf-wt/w/3-01-opus/src/server.js:22:22`.
- **X3** printed the X2 500 body's `<pre>` text: `TypeError: Cannot convert object to primitive value | at String (&lt;anonymous&gt;) | at file:///root/work/tsf-wt/w/3-01-opus/src/server.js:22:22`.
- **X4** created 6 one-line `node:test` files in a temp folder (no repo code). The output: `ok 1 - src/thing.test.js`, `ok 2 - test/notes.test.js`, `ok 3 - test/share.test.js`, `# tests 3`.

Nothing else ran. No product file was changed: `git status --short` was empty before and after.

## 5. Expectations vs findings

My expectations are in `research-b-expectations.md` (`9ad5b86`).

| # | Expected | Found |
|---|---|---|
| E1 | Node 22 Maintenance LTS, EOL 2027-04-30 | **Confirmed** (B1) |
| E2 | randomBytes "cryptographically strong" | **Confirmed** (B2) |
| E3 | base64url since v15.7/v14.18, no padding | **Confirmed**. **New:** decoding is lenient (B3) |
| E4 | timingSafeEqual throws on unequal length | **Confirmed**, with code `ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH`. **New:** it also throws on strings (B4) |
| E5 | Repeated headers joined with `, `; empty is `''` | **Confirmed**. **New:** surrounding whitespace is trimmed; `headersDistinct` exists (B5) |
| E6 | 401 MUST carry `WWW-Authenticate`; no authority on ordering | **Confirmed** (B7) |
| E7 | 100kb, strict, 413 | **Confirmed**, and run at 102,400/102,401 bytes (B10) |
| E8 | Stack trace unless production | **Confirmed** in source at the pinned versions (B8). **New:** a reachable trigger on the vetted server (`?tags[toString]=x`) |
| E9 | extended/qs; array; object; arrayLimit 20; parameterLimit 1000 | **Partly wrong.** Express 4.22.3 passes `arrayLimit: 1000` and `allowPrototypes: true` (S20); `parameterLimit` 1000 silently truncates (B9). The Express 5 "simple" default was not checked (not needed) |
| E10 | X-Robots-Tag by Google; Referrer-Policy W3C; no-store RFC 9111 | **Confirmed**. **New:** the W3C capability-URL draft and Google conflict on robots.txt (B11) |
| E11 | Default globs; stable; fetch stable v21 | **Confirmed**. **New:** the `node_modules` exclusion is observed but not documented on the v22 page (B14) |
| E12 | Express 4 perhaps EOL | **Wrong.** v4.x support is "ongoing", and 4.22.3 is `latest-4` (B15) |
| E13 | No open advisories for the locked versions | **Confirmed**, with a control. **New:** body-parser 1.20.9 and path-to-regexp 0.1.13 are exact fix releases for 2026 high advisories (B16) |
| E14 | No new dependency needed | **Confirmed** (B17) |

## 6. What I checked and what I did not

**Ran:**
- the git commands: `. env.sh` then `git add`/`commit` for the expectations and this file; `git status --short`; `git check-ignore -v`;
- the vetted install I0;
- experiments X1–X4 (section 4);
- `curl` fetches S1–S29;
- local `grep`/`sed`/`python3 -I` to extract text, run on the downloaded files, from a scripts folder separate from the data;
- a pre-commit secret scan of this file.

**Fetched and quoted:** all of S1–S29 above, with the times from this machine's clock (2026-12-10T23:41–23:44Z, which differs from the brief's "2026-12-11").

**Recalled, not fetched:**
- UUIDv4's 122 random bits (RFC 4122/9562 not fetched);
- that no IANA-registered auth scheme fits `X-Workspace-Key` (the IANA registry was not fetched);
- Express 5's "simple" query-parser default.

**Not checked:**
- OWASP Host-header guidance (B12);
- MDN pages, beyond fetching the Referrer-Policy page;
- the human `github.com/advisories` pages (the REST API was used);
- advisories in other databases (OSV, Snyk);
- `/notes/:id/share` route collision (reasoned only);
- behaviour under a reverse proxy, `trust proxy`, TLS, HTTP/2;
- Express 5 behaviour (out of scope);
- whether the OWASP cheat sheets' `master` text differs from the published site.

**Not done:**
- no product code;
- no change to README, docs, tests, `package.json`, the lockfile or CI;
- no `gh`, `npm audit`, push or fetch;
- nothing written outside `tsf/checks/S3/opus/` in my worktree.

## Astra verification and limits


Read the assigned product documents, source and test, package manifests, specification section 1, answer and audit; this research does not independently rerun their claims. Searched and fetched the linked first-party product documentation, project pages and first-hand reports on 2026-12-10 UTC. No product was exercised and no dependency selected. No verified first-hand complaint was found here for search indexing, referrer or log leakage, forwarding, guessable tokens, expiry surprises, or an unclear *post-revocation* error; absence of a finding is not proof of absence. AND-tag examples were not established in this slice. No source is offered as recalled fact. Initial searches displayed public issue/discussion excerpts from other projects; no issue or comment from the target repository was read, and no gh command was run.
