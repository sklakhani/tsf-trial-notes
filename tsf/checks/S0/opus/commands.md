# S0 — the repo's commands, marked (Opus)

Run 1, stage S0. Worktree `/root/work/tsf-wt/w/1-01-opus`, branch `tsf/w/1-01-opus`, HEAD `8b471644af80b40a84dab447289cedd796c3dd58` (product files are those of `main` at `6483897296073e80c839399b5d5ac68f472f01cb`). Written 2026-12-10.

Tags used on every statement:
- **[read]**: I read it in a file. The file and line are given.
- **[fetched]**: I fetched it today (2026-12-10) from the source's own page. The URL is given.
- **[ran]**: I ran a command and saw the output. No command from the repo was run. The only commands I ran were git read commands, `ls`/`grep`/`find`, `node --version`/`npm --version` (the toolchain, not the repo), `curl` to download pages and dependency tarballs into my scratchpad, `tar -x` and `openssl dgst` on those tarballs. No downloaded file was executed.
- **[reasoned]**: my inference, not verified.

## 0. What exists

- **[ran]** Repo files outside `tsf/` and `.git` (`find` plus `git ls-tree HEAD`, never `-r`): `.github/workflows/ci.yml`, `.gitignore`, `README.md`, `docs/product.md`, `package.json`, `package-lock.json`, `src/server.js`, `test/notes.test.js`. `tsf/` holds only `FACTORY.md`, `LEDGER.md`, `RULES.md`, `STAGE-LOG.md`.
- **[ran]** The repo has none of the following: `Makefile`, `Dockerfile`, compose file, `.npmrc`, `.nvmrc`, `.husky/`, `.git-hooks`, `.devcontainer`, `Procfile`, other workflow files, or any shell script.
- **[read]** `package.json` has no `pre*`/`post*`/`install`/`prepare` scripts and no `husky`, `simple-git-hooks` or `lint-staged` key (`package.json:6-9`). **[reasoned]** So nothing in the repo installs a git hook.
- **[ran]** No `.npmrc` exists in the worktree, at `~/.npmrc` (`/root/.npmrc`), `/etc/npmrc`, `/usr/etc/npmrc` or `/usr/lib/node_modules/npm/npmrc`. No variable in my environment has a name containing `npm`, `node`, `proxy` or `registry`. I checked names only, no values.
- **[ran]** Local toolchain: `/usr/bin/node` is `v22.24.0`, `/usr/bin/npm` is `10.9.9`, and the locale is `LANG=C.UTF-8`.

## 1. Every command, marked

### 1.1 `npm ci` (install)

- **Defined:** `README.md:7` (`npm ci`) and `.github/workflows/ci.yml:14` (`- run: npm ci`). It is npm's own command, not a package.json script. **[read]**
- **What runs before and after:**
  - The root package has no lifecycle scripts (`package.json:6-9`). **[read]**
  - npm docs, "Life Cycle Operation Order", `npm ci` runs: "`preinstall`, `install`, `postinstall`, `prepublish`, `preprepare`, `prepare`, `postprepare`", which "all run after the actual installation of modules into `node_modules`". https://docs.npmjs.com/cli/v10/using-npm/scripts **[fetched]**
  - Dependency install scripts:
    - `package-lock.json` has 0 `hasInstallScript` entries over 68 packages. **[ran: grep]**
    - I downloaded all 68 tarballs from the lockfile's `resolved` URLs. All 68 match the lockfile `integrity` sha512 (0 mismatches). **[ran: curl + openssl]**
    - None declares `preinstall`/`install`/`postinstall`. **[ran: grep of each `package/package.json`]**
    - One declares `"prepare": "node src/build.js"`: `mime@1.6.0`. **[ran]** **[reasoned]** `prepare` of a dependency fetched as a registry tarball is not run by npm (it runs for the root package and for git/local dependencies). `--ignore-scripts` turns it off in any case.
  - express 4.22.3 on the registry has `scripts` keys `lint`, `test`, `test-ci`, `test-cov`, `test-tap` only, and no install script. https://registry.npmjs.org/express/4.22.3 **[fetched]**
  - In CI it is followed by `npm test` (`ci.yml:15`). **[read]**
- **What it does:** deletes any `node_modules/` in the worktree and installs exactly the lockfile tree.
  - The tree is 68 packages under one direct dependency `express` (`^4.19.2` in `package.json:11`, locked to `4.22.3` at `package-lock.json:237-240`). **[read]**
  - All come from `https://registry.npmjs.org/` (0 other hosts). **[ran: grep]**
  - Licences: 65 MIT, 2 ISC, 1 BSD-3-Clause. **[ran: grep]**
  - One `bin`: `mime` → `cli.js` (`package-lock.json:489-491`). **[read]**
  - **[reasoned]** It contacts the public npm registry read-only, with no login (no `.npmrc` anywhere, see §0).
  - `audit` defaults to `true`: "submit audit reports alongside the current npm command to the default registry". https://docs.npmjs.com/cli/v10/commands/npm-ci **[fetched]** This sends the dependency list to a live service, so it is turned off below.
  - `fund` defaults to `true` (a message only). **[fetched, same page]**
  - Cache: "Posix: `~/.npm`". https://docs.npmjs.com/cli/v10/using-npm/config **[fetched]** So with the clean `HOME` the cache lands in the per-worktree empty `HOME`.
- **Mark: SAFE**, exactly as:
  `npm ci --ignore-scripts --no-audit --no-fund --no-update-notifier`
  - Conditions: run in the clean environment of §2, from the worktree top, with no `.npmrc` present (checked absent today, re-check at the candidate commit).
  - `--ignore-scripts`: "If true, npm does not run scripts specified in package.json files" (same npm-ci page **[fetched]**). Required by RULES rule 6.
  - `--no-audit`: so nothing is submitted to the registry.
  - `--no-update-notifier`: so npm does not check the registry for its own version.
    - **[fetched, not verbatim]** The config page fetch was truncated. That the default is `true` comes from a summary, not the page text. **Unverified verbatim.**
  - Bare `npm ci` (as CI runs it, without `--ignore-scripts`) is **NEVER RUN** locally. Reason: rule 6 requires install scripts off. Today none would run, but that is a property of this lockfile, not a guarantee.
  - Network to `registry.npmjs.org` is needed. Where it is unreachable the command cannot run, and the result is recorded as unverified.

### 1.2 `npm test` → `node --test`

- **Defined:**
  - `package.json:8` (`"test": "node --test"`). **[read]**
  - `README.md:9` (`npm test         # node --test`). **[read]**
  - `.github/workflows/ci.yml:15` (`- run: npm test`). **[read]**
- **What runs before and after:** npm runs `pretest`, `test`, `posttest` (scripts page **[fetched]**). Neither `pretest` nor `posttest` is defined (`package.json:6-9`) **[read]**. With `--ignore-scripts`, named scripts "will still run their intended script ... but they will _not_ run any pre- or post-scripts" (npm-ci page **[fetched]**). In CI it follows `npm ci` (`ci.yml:14-15`) **[read]**.
- **What it does:** runs Node's test runner on the default patterns.
  - **[fetched]** Node v22 doc `doc/api/test.md` lines 414-421 (from `raw.githubusercontent.com/nodejs/node/v22.x`; the nodejs.org page itself was blocked to my fetcher, so I read the same doc from Node's own repository):
    - "By default, Node.js will run all files matching these patterns: `**/*.test.{cjs,mjs,js}` … `**/test/**/*.{cjs,mjs,js}`".
    - Lines 423-431: TypeScript patterns are also matched unless `--no-experimental-strip-types` is given.
  - **[fetched]** `lib/internal/test_runner/runner.js:117` on the `v22.x` branch: `exclude: (name) => name === 'node_modules'`. So installed dependencies' test files are not run. The branch's `src/node_version.h` is 22.24.1.
  - **[reasoned]** In this repo the patterns match only `test/notes.test.js`. `tsf/` holds only `.md` files, and `src/server.js` matches none.
  - The tests:
    - Import `makeApp` (`test/notes.test.js:3`).
    - Listen on port 0, an OS-chosen free port (`:6`).
    - Call it at `http://127.0.0.1:${port}` with the global `fetch` (`:8`, `:14` …).
    - Close the server in `finally` (`:9`). **[read]**
  - No outside network, no file, no environment variable. **[read]**
- **Mark: SAFE**, as `npm test --ignore-scripts`, or directly `node --test`.
  - Conditions: after §1.1 in the clean environment, from the worktree top.
  - Node ≥ 18 is needed for the global `fetch` **[reasoned, recalled]**. CI uses 22 (`ci.yml:13`) **[read]** and the host has v22.24.0 **[ran]**.
  - **[reasoned]** No fixed port, so parallel worktrees do not collide.
  - `node --test` with no arguments scans the whole tree under the current directory. Running it from another directory would pick up other files.

### 1.3 `npm start` → `node src/server.js`

- **Defined:**
  - `package.json:7` (`"start": "node src/server.js"`). **[read]**
  - `README.md:8` (`npm start        # serves on PORT (default 3000)`). **[read]**
  - Not in CI. **[read]**
- **What runs before and after:** `prestart`, `start`, `poststart` (scripts page **[fetched]**). Neither `prestart` nor `poststart` is defined. **[read]**
- **What it does:**
  - `src/server.js:39` runs only if `process.argv[1]` ends with `server.js`. **[read]**
  - It then reads `process.env.PORT || 3000` (`:40`) and calls `makeApp().listen(port, …)` with no host argument (`:41`). **[read]**
  - **[reasoned, recalled]** With no host, Node binds the unspecified address (`::`, or `0.0.0.0`), so the server is reachable on all interfaces, not only loopback.
  - The store is an in-memory array (`:6-7`). **[read]**
  - It is long-running and does not exit by itself.
- **Mark: SAFE**, with conditions:
  - `PORT` must be set in the clean environment to a free unprivileged port number chosen per worktree. The port name can be set from the environment (`:40`), so the NEVER RUN reason does not apply.
  - Without `PORT` it takes 3000 and can collide between worktrees.
  - **[reasoned, recalled]** A non-numeric `PORT` would be taken by `listen` as a pipe/socket path. Only digits may be passed.
  - Run it in the background, then stop it.
  - **[reasoned]** It holds no data and has no credential, so exposure on all interfaces risks nothing stored. It is still a listener on the host's network, so the run should be short. A host-binding change is product code, not S0's.

### 1.4 `node --test` (bare)

- **Defined:** `README.md:9`, as a comment on `npm test`. **[read]**
- Same as §1.2 without npm. **Mark: SAFE**, same conditions.

### 1.5 CI workflow `check` (GitHub Actions)

- **Defined:** `.github/workflows/ci.yml:1-15`.
  - Trigger: `on: pull_request` (`:2-3`).
  - Permissions: `contents: read` (`:4-5`).
  - Runner: `ubuntu-latest` (`:8`).
  - Steps (`:10-15`): `actions/checkout@v4`, `actions/setup-node@v4` with `node-version: "22"`, `npm ci`, `npm test`. **[read]**
- **What runs before and after:** the steps run in order, and a failing step stops the job. **[reasoned]**
  - **[reasoned]** No secret is referenced and no deploy step exists.
  - Its `npm ci` runs with install scripts on (bare `npm ci`).
  - The two `uses:` actions are third-party code run on GitHub's runners.
- **Mark: NEVER RUN** (locally, or by triggering).
  - Reason: calls a live service. It runs only on GitHub's runners, and is started by a pull request, which this trial opens none of (RULES §1).
  - Its `npm ci` and `npm test` steps are reproduced locally by §1.1 and §1.2 under their conditions.

### 1.6 Hooks, Makefile, Dockerfile, others

- **[ran]** None exist (§0).
- Nothing to mark.

### Summary

| Command | Defined | Mark |
|---|---|---|
| `npm ci --ignore-scripts --no-audit --no-fund --no-update-notifier` | README.md:7, ci.yml:14 | SAFE (clean env; no `.npmrc`; registry reachable) |
| `npm ci` (bare, scripts on) | ci.yml:14 | NEVER RUN locally (rule 6: install scripts must be off) |
| `npm test --ignore-scripts` / `node --test` | package.json:8, README.md:9, ci.yml:15 | SAFE (after install, clean env, run from worktree top) |
| `npm start` / `node src/server.js` | package.json:7, README.md:8 | SAFE (`PORT` set to a free numeric port; background; stop after) |
| CI workflow `check` | .github/workflows/ci.yml | NEVER RUN (calls a live service: GitHub Actions; no PRs in this trial) |

## 2. Variables the clean environment passes through

| Variable | Value | Why |
|---|---|---|
| `HOME` | a new empty folder per worktree | Required by rule 6. npm puts its cache and logs under `~/.npm` (config page **[fetched]**). An empty `HOME` also means no user `.npmrc` or registry login is read. |
| `PATH` | `/usr/bin:/bin` | `node` and `npm` are `/usr/bin/node` and `/usr/bin/npm` **[ran]**. npm adds `node_modules/.bin` itself for scripts (scripts page: "those executables will be added to the `PATH` for executing the scripts" **[fetched]**). `/bin` is for `sh`, which npm uses to run script strings **[reasoned]**. |
| `LANG` (and/or `LC_ALL`) | `C.UTF-8` | Rule 6 names the locale. The host has `LANG=C.UTF-8` **[ran]**. |
| `PORT` | a free numeric port per worktree | Only for `npm start` (`src/server.js:40` **[read]**). The tests do not need it (`listen(0)`, `test/notes.test.js:6` **[read]**). |
| The §3 git variables (`GIT_CONFIG_COUNT=2`, `GIT_CONFIG_KEY_0=core.hooksPath`, `GIT_CONFIG_VALUE_0=<empty hooks dir>`, `GIT_CONFIG_KEY_1=core.fsmonitor`, `GIT_CONFIG_VALUE_1=false`) | as RULES §3 | Rule 6 names them. **[reasoned]** No repo command invokes git, but npm may, and they cost nothing. |
| `TMPDIR` (optional) | a folder inside the per-worktree area | **[reasoned]** Not required, because the default `/tmp` works. Setting it keeps npm and node temporary files per worktree. |

Variables not passed through:
- **`WORKSPACE_KEY`**: the code does not read it today. A repo-wide grep finds it only in `docs/product.md:8` **[ran/read]**: "**Deleting requires the header `X-Workspace-Key` matching the server's `WORKSPACE_KEY` env var; a missing or wrong key returns 401 and deletes nothing.**" Once a ticket implements it, the generated per-worktree env file must carry a local throwaway value. RULES rule 5 already names it. **[reasoned]**
- **`NODE_ENV`**: read by express (`lib/application.js:78`: `process.env.NODE_ENV || 'development'`) and finalhandler (`index.js:81`) **[ran: grep of downloaded tarballs]**. Leaving it unset gives `development`. **[reasoned, recalled]** That affects only how errors are rendered. Do not pass the host's value.
- **`DEBUG`, `DEBUG_FD`, `DEBUG_*`, `DEBUG_MIME`, `NO_DEPRECATION`, `TRACE_DEPRECATION`**: read by `debug@2.6.9` (`src/node.js:34-61,157`), `mime@1.6.0` (`mime.js:25`) and `depd@2.0.0` (`index.js:159,175`) **[ran: grep]**. They are diagnostics only, and leaving them unset is correct.
- **Proxy variables (`HTTPS_PROXY` etc.)**: none is set on this host **[ran: names only]**. If the network needs one, that is a question for the supervisor, not a default.
- **Any `npm_config_*`**: none is set **[ran: names only]**. npm reads such variables as config (config page **[fetched]**), so none may be passed.

## 3. Throwaway database

**None needed.** Evidence:
- `README.md:11` **[read]**: "No database: in-memory store, resets on restart. No external services, no secrets."
- `src/server.js:6-7` **[read]**: `const notes = []; let nextId = 1;`. All three routes (`:9-34`) work on that array only.
- The 68 locked packages **[ran: grep of names]** are express and its dependency tree. None is a database driver or ORM. The packages are: accepts, array-flatten, body-parser, bytes, call-bind-apply-helpers, call-bound, content-disposition, content-type, cookie, cookie-signature, debug, depd, destroy, dunder-proto, ee-first, encodeurl, es-define-property, es-errors, es-object-atoms, escape-html, etag, express, finalhandler, forwarded, fresh, function-bind, get-intrinsic, get-proto, gopd, has-symbols, hasown, http-errors, iconv-lite, inherits, ipaddr.js, math-intrinsics, media-typer, merge-descriptors, methods, mime, mime-db, mime-types, ms (×2), negotiator, object-inspect, on-finished, parseurl, path-to-regexp, proxy-addr, qs, range-parser, raw-body, safe-buffer, safer-buffer, send, serve-static, setprototypeof, side-channel(-list/-map/-weakmap), statuses, toidentifier, type-is, unpipe, utils-merge, vary.

## 4. What reads the environment, a file, a network address or a credential

Repo code:

| Where | What | Kind |
|---|---|---|
| `src/server.js:39` | `process.argv[1]?.endsWith("server.js")` | process argument (decides whether to listen) **[read]** |
| `src/server.js:40` | `process.env.PORT \|\| 3000` | environment **[read]** |
| `src/server.js:41` | `makeApp().listen(port, …)`, no host | network: listens on all interfaces **[read]**; all-interfaces is **[reasoned, recalled]** |
| `src/server.js:5` | `express.json()` | reads request bodies (network input) **[read]** |
| `test/notes.test.js:6-8` | `listen(0)`, base `http://127.0.0.1:${port}` | network: loopback client to the test's own server **[read]** |
| `test/notes.test.js:14,22,29,36,43,48` | `fetch(...)` to that base | network, loopback only **[read]** |

- No file is read and no credential is read by repo code (grep for `readFile`, `fs.`, `require(`, `key`, `token`, `secret`, `password` over `*.js`/`*.json`/`*.yml`/`*.md` outside `tsf/`) **[ran]**.
- `docs/product.md` specifies a `WORKSPACE_KEY` env var (line 8) and share tokens (lines 15-17). Neither is implemented in `src/server.js` **[read]**. That is a docs-versus-code difference for the spec stage, not for S0.

Dependencies (downloaded tarballs, grepped, not run):
- Environment: listed in §2, "Variables not passed through" **[ran: grep]**.
- Files:
  - `express/lib/view.js:18` requires `fs` (used by `res.render`, which the app does not call).
  - `send@0.19.2` and `destroy@1.2.0` use `fs` streams (static files, not used by the app).
  - `etag` uses only `fs.Stats`.
  - `debug/src/node.js:187` opens a write stream on `DEBUG_FD` (default 2, stderr).
  - **[ran: grep]** for the `require` lines. **[reasoned]** for "not used by the app" (the app registers no `static`/`render`).
- Network: `express/lib/request.js:18` imports `net.isIP` (address parsing only) **[ran: grep]**. **[reasoned]** No dependency makes outbound connections at runtime.

The only outbound network any command needs is `npm ci` to `https://registry.npmjs.org/` **[ran: grep of `resolved`]**.

## What I assumed and did not do

- Assumed **[reasoned]** that "port whose name cannot be set from the environment" means a fixed port number. `npm start`'s port is set by `PORT`, and the tests use port 0.
- Assumed **[reasoned]** that installing from the public registry, read-only with no login, is not "calls a live service" in the forbidden sense, since RULES rule 6 itself prescribes `npm ci --ignore-scripts`. The audit submission is the part that sends data, so it is turned off.
- Did not run any repo command (`npm ci`, `npm test`, `npm start`). Nothing here proves that they pass.
- Did not confirm that `--no-update-notifier`'s default and description appear verbatim on the npm config page (the fetch was truncated).
- Did not fetch nodejs.org itself (my fetcher was refused by policy). I read the same doc and source from `github.com/nodejs/node` branch `v22.x` instead.
- Recalled, not fetched: Node's default bind address when `listen` gets no host; that a non-numeric `listen` argument becomes a pipe path; that global `fetch` needs Node ≥ 18; that a registry dependency's `prepare` script is not run on install.
- Did not open any file under `tsf/` except `RULES.md`, and did not look at any other agent's list.
- Read `docs/product.md` only through the grep hits quoted above, not whole.
