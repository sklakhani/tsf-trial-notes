# Builder panel report

All findings and estimates below are **reasoned from the named files**, not executed. I ran no product, install, tests, or throwaway experiment. I did not verify candidate behavior, CI, network boundary, dependency internals, external claims, or the previous experiments. I did not read any other report under `tsf/checks`, `tsf/source`, `tsf/DECISIONS.md`, or `tsf/ASSUMPTIONS.md`.

## Findings

1. **Blocker — SPEC §3, lines 66–70; §6 R-54/R-55:** The exact replacement prose contains literal backslashes in `realm=\"notely\"` and `{\"error\": \"unauthorized\"}` and requires copying it exactly. Markdown displays those backslashes as part of inline code, so the resulting product documentation describes a different challenge and invalid JSON from §6's actual wire values. Two builders could copy literally or silently correct the text. Decide the literal document text before the mandated first ticket.
2. **Major — SPEC §13.5, startup ports; RULES §5.2–5.3; .github/workflows/ci.yml:13–15:** The fixed 4301–4309 approach is justified by a separate network namespace per test run, but unchanged CI runs bare `npm test` without that isolation. Other processes on a shared runner, or concurrent test runs on a developer machine, can occupy the fixed ports. The plan treats a bind failure as a product test failure. Specify a portable CI strategy and reconcile it with the assigned-port rule before implementing startup tests. This is reasoned, not a claim that CI fails today.
3. **Major — SPEC §13.2 and §13.4, link-store injection:** `makeApp` accepts a replacement boundary, but the named operations, signatures, return values and order for lookup/link/unlink are not specified. Two builders can implement incompatible injected stores and tests, particularly on note deletion and fault injection. Specify an interface or explicitly delegate the private interface and its tests to one ticket.
4. **Major — SPEC §13.2, share router before `express.json()`; §6 R-39 and freeze:** A request to an existing route with an unmatched share path falls through to the parser, but a request matching the new routes bypasses it even with malformed or oversized JSON. The plan states this for the three routes, but does not specify behavior for requests with bodies on wrong methods, and §13.6 observes only selected examples. Specify whether wrong-method malformed/oversized bodies retain baseline parser behavior; otherwise builders may place fallthrough or parsing differently. This is reasoned; no new route was run.
5. **Major — SPEC §3 lines 61–68:** The first ticket marks F3 “built” and describes implemented deletion/share behavior before product code is built. That creates an intermediate commit where the source-of-truth product document asserts behavior the application lacks. Specify whether intermediate ticket commits must remain releasable and whether the documentation should instead land atomically with implementation. The stated first-ticket order itself is clear; the concern is its consequence, not an inferred alternative requirement.
6. **Nit — SPEC §3 lines 46–49; §13.2; package.json:10–11:** Baseline describes Express 4.22.3 as the dependency, while package.json requests `^4.19.2`; the installed version is lockfile-dependent. Distinguish declared range from locked version to avoid treating the manifest as exact. The three-route app, array store, test descriptions, pull-request workflow and tag/delete drift otherwise match the inspected source. No version installation was performed.

## Tickets and order

Estimate **four** implementation tickets for all Must and Should, contingent on resolving the above and the explicitly unreviewed product calls. All include their relevant tests and TRACE updates; no new dependency or CI change is assumed.

1. Exact documentation amendments (R-54–55), first as §3 requires, after resolving the literal text and intermediate-state issue.
2. Delete authorization, key validation and startup warnings (R-1–14, R-68–69), updating the existing delete test and adding isolated startup and duplicate-header coverage.
3. AND tag matching and retained baseline regression tests (R-15–20, R-40–53), preserving the old tests as required.
4. Share store/router, headers, collision, revoke/delete integration and fault tests (R-21–39), building on ticket 2's deletion guard. Review/verify the full candidate and TRACE after integration. Tickets 2 and 3 can be developed independently after ticket 1; 4 depends on 2 for deletion integration. This is a sizing judgment, not a claim that tickets already exist.

## Questions before building

- **PRODUCT:** Does the user approve the still-unreviewed A-2, A-3 and urgent A-5 choices, especially unkeyed workspace/share management and reliance on an operator-supplied public boundary? SPEC §§2, 7, 16 explicitly condition behavior on them.
- **PRODUCT:** Should the exact documentation examples contain real JSON/challenge characters without literal backslashes? SPEC §3 lines 66–70.
- **PRODUCT:** Is the intentionally inaccurate intermediate documentation commit acceptable, or must docs and behavior become true together? SPEC §3 lines 61–68.
- **TECHNICAL:** What portable startup-port strategy satisfies both the factory's assigned-port rule and the unchanged CI/developer `npm test` environment? SPEC §13.5; RULES §5; CI lines 13–15.
- **TECHNICAL:** What is the injected link-store interface and its failure contract, or may its ticket choose one privately? SPEC §13.2, §13.5.
- **PRODUCT:** For wrong-method requests with malformed or oversized JSON on share-shaped paths, should the existing parser's behavior be preserved or should the share router handle them? SPEC §13.2 and §13.6.

No other decision is asserted necessary for implementation on the inspected specification; ordinary private design choices remain with the builder. The test estimate and absence of further questions are reasoned and bounded by the files inspected, not proof of completeness.
