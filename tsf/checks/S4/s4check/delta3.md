# S4 supervisor edit verification — PASS

Reasoned from `tsf/checks/S4/supervisor-edit-3.md` and the requested read-only diff of e6eb30a..d01813d for SPEC and TRACE; I did not author the supervisor edit. Ran the requested git diff with env.sh. No product code, runtime test, external source or records HEAD identity was independently verified.

- **M1 PASS:** SPEC R-28 title now says “unless the same 256-bit value is drawn again”; R-28.1 explicitly assumes a controlled random source that does not redraw the revoked value. R-32.2 gives the same condition after restart. TRACE R-28 reflects the exception. This resolves the absolute acceptance outcomes identified in delta2, consistent with the quoted D-5 decision.
- **M2 PASS:** SPEC R-36 now says the three headers “are set before routing on every request whose path is under `/share/`, whatever the method and whatever the answer”; R-36.5 adds a code-review criterion for that rule and TRACE includes the new criterion. The former examples remain.
- **Scope PASS:** The requested diff changes only R-28, R-32.2, R-36 and the corresponding TRACE entries; no unrelated changes appeared in these two files. The supervisor note explains the limited edit and the declined control-case suggestion.

**NOTE:** This is a document delta verification, not a claim that an implementation satisfies the criteria. No product tests, install, network, gh or push ran; no new defect was found in the inspected edit.
