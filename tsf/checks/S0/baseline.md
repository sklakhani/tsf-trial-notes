# S0 baseline — run by the supervisor, 2026-12-10

**Ran**, not reasoned. Product commit `6483897296073e80c839399b5d5ac68f472f01cb` (the product files of `main`), in a throwaway worktree `/root/work/tsf-wt/w/1-06-baseline` (branch `tsf/w/1-06-baseline`), with the commands marked SAFE in RULES.md section 5 at records commit `ac4775af130133feee8ebde825155f5ee235b087`.

## Install

Clean environment (`env -i`), HOME `/root/work/tsf-wt/home/1-06-baseline`, outside the namespace:

```
npm ci --ignore-scripts --no-audit --no-fund --no-update-notifier
```

- First attempt, with both `npm_config_userconfig` and `npm_config_globalconfig` set to `/dev/null`, failed before installing anything: `double-loading config "/dev/null" as "global", previously loaded as "user"`, exit 1.
- Second attempt, with `npm_config_globalconfig` set to an empty file `<HOME>/npmrc-global-empty`: `added 68 packages in 3s`, exit 0.

## Tests

Clean environment, inside a fresh network namespace with only loopback (`unshare -n sh -c 'ip link set lo up && node --test'`). `PATH` had to include `/usr/sbin` for `ip`.

```
ok 1 - create and list notes
ok 2 - tag filter returns tagged notes
ok 3 - delete removes a note
# tests 3   # pass 3   # fail 0   # cancelled 0   # skipped 0   # todo 0
```

Exit 0. **No test fails at the baseline.**

## What the baseline does not cover (read, not run)

The three tests do not exercise: the workspace key on DELETE; a filter with more than one tag (where AND and OR differ); 400 on empty text; 404 on an unknown id; anything of F3. S1 audits these.

## Corrections to RULES.md section 5.2 made from this run

1. `npm_config_globalconfig` = `<HOME>/npmrc-global-empty` (an empty file made with the HOME folder), not `/dev/null`.
2. `PATH` = `/usr/bin:/bin:/usr/sbin` (adds `/usr/sbin` for `ip`, used only to bring up loopback in the namespace).
