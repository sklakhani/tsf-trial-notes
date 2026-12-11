# Fresh reader report — incomplete

## What it proposes

Reasoned from the visible specification: preserve the existing single-process in-memory notes API while requiring a workspace key to delete, matching all requested tags, and adding public read-only links with revocation. The operator must provide a boundary and HTTPS; data and links disappear on restart.

## How the product works as described

Reasoned from the visible specification and TRACE: callers create and list notes and filter by tags without a key; deletion needs the configured key. A caller creates one live share link per note, sends the public address plus returned path, and can revoke the link. A reader holding the link can fetch that note. Deletion or restart ends links. The operator must prevent public access to the other API routes.

## Findings and questions

- **Major — PRODUCT — SPEC §§2, 4.2, 16:** A-5 remains unreviewed: is an operator-enforced boundary acceptable, or must note and share-management routes require a key? The choice changes authorization and the product scope. This is an explicitly acknowledged unresolved decision, not evidence that the spec conceals it.
- **Major — TECHNICAL — SPEC §§2, 5.2, 16:** What specific deployment boundary will distinguish public readers from workspace callers while permitting GET and HEAD on share paths, including route casing and encoded paths? The spec assigns setup to the operator but no deployment is available to verify. This is an operational decision, not necessarily a code blocker.
- **Nit — SPEC §2 and §17:** The boundary is described as exposing only GET in places, while §16 explicitly includes HEAD. A reader must reconcile the descriptions.

## Coverage and limitations

I ran `wc -l`, attempted to read SPEC in 120-line chunks, and read all 81 lines of TRACE. The combined tool response was truncated, including the middle of SPEC: **I did not read every line**. I did not complete the required whole-document review, term inventory, step inventory, or complete question list. I did not read the remaining cited repository documents or decision and assumption entries. Findings are reasoned from the visible text; no product tests, runtime checks, external research, or deployment verification were run. This report is partial and must not be treated as a completed panel review.
