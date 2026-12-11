# S9 final verification — Astra

Compared SPEC at records HEAD `853793258e3dcb693e3b69f1e9bf4c324522477f` against `ab1a37a`. These verdicts are reasoned from the diff and the previously reviewed D-6/D-13 requirements; no proxy or product was run.

| Check | Verdict | Evidence |
|---|---|---|
| Delta3 F1: demonstration environment | **PASS** | §15.3 opening now refers to process-specific environments; step 0 omits the key and later processes use the fake key. |
| Delta3 F2: boundary ambiguity and checks | **PASS** | §16 requires byte-for-byte forwarding and rejects dot segments, backslashes, encoded separators and encoded dots, with case-insensitive hex; outside checks include traversal forms, a percent-encoded token and HEAD. Actual proxy configuration remains the operator's responsibility. |
| D-6/D-13 and outside checks | **PASS** | Rule matches literal `/share/` prefix case-insensitively, permits one token segment and trailing slash, and permits a percent-encoded token letter. The listed positive GET/HEAD cases and three headers agree; the negative prefix, traversal and method checks follow the rule. |
| Other movement | **PASS with note** | Remaining changes update A-2 call ownership and its user-facing description, as requested. R-55's title also changes “one secret” to “one configured secret”, consistent with the previously ruled bearer-secret clarification; see N1. |

**NOTE N1 — R-55 title.** This additional title clarification is outside the two F1/F2 edits but is consistent with §2/§8 and does not change R-55.1. No fix is necessary.

**Ran:** read-only requested Git diff and records HEAD, plus Git whitespace check for this report. **Reasoned:** all verdicts. **Not run:** proxy or backend behavior, outside checks, product tests, CI or deployment; the proposed boundary is not proof of a configured deployment. No records or product files changed.
