# S2 intent — Astra

## What is asked and for whom

The user asks to make deletion require the workspace key, make tag filtering require every listed tag, and build public share links. The user's answer says: “Make the code match docs/product.md: deleting a note needs the X-Workspace-Key header and returns 401 without it or with a wrong one; the tag filter matches notes that carry every listed tag. And build F3, the public share links” (tsf/source/2026-12-10-run2-A1-answer.md:12). It also says “Nothing else changes: the other behaviours stay as the code has them for now, and the specification will decide the details I have not” (same line).

The product is described as “A tiny notes SaaS” (README.md:3) that “stores short notes for one workspace” (docs/product.md:3). **Inference:** the direct beneficiaries are people using that workspace to keep and find notes and people given a link to read one; the input does not identify a more specific audience or deployment context.

## What would make it work

**Inference:** a satisfactory result would retain the existing note workflow while demonstrating all of the following:

- A missing or wrong key produces 401 and leaves the note intact, while a matching key permits deletion. The product says “Deleting requires the header `X-Workspace-Key` matching the server's `WORKSPACE_KEY` env var; a missing or wrong key returns 401 and deletes nothing” (docs/product.md:8).
- A multi-tag request returns only notes with all requested tags: “every listed tag (AND match)” (docs/product.md:12). The current source says “matches notes carrying ANY wanted tag” (src/server.js:23); the existing test queries only `?tags=work` (test/notes.test.js:36), so **inference:** it cannot distinguish AND from OR.
- A share can be created, read and revoked: “`POST /notes/:id/share` returns `{url}` with an unguessable token”; “`GET /share/:token` returns the note read-only, no other routes exposed”; “`DELETE /notes/:id/share` invalidates the token” (docs/product.md:15–17).
- Other existing behaviours remain as the code has them, as the user directs above. The current delete test sends no key and expects 204 (test/notes.test.js:48–49); **inference:** this assertion must change to verify the requested guard.

## Smallest product

**Inference:** extend the existing single-workspace notes API, rather than assume a new UI, account system or storage service: preserve creation, listing and existing storage behaviour; add the deletion guard, AND filtering, and the three documented sharing operations. The current application keeps `const notes = []` (src/server.js:6), and README says “No database: in-memory store, resets on restart. No external services” (README.md:11). This is a scope interpretation, not a decision about unspecified sharing or security details. README also says “no secrets” (README.md:11), whereas the required deletion guard names `WORKSPACE_KEY` (docs/product.md:8); that documentation conflict remains for the specification.

## Three largest open questions

These are **inferences about priority**, not decisions. The user explicitly leaves details to the specification (tsf/source/2026-12-10-run2-A1-answer.md:12).

1. **Access and key policy:** Who may create and revoke a share, and what happens if the workspace key is unset or empty? The audit identifies “who may create one” and “what the server does when `WORKSPACE_KEY` is unset” as open (tsf/spec/DRIFT.md:27); it also notes reads and creates lack a specified identity requirement (tsf/spec/DRIFT.md:89).
2. **Share lifecycle and exposure:** How long do tokens live, can several links exist, what happens on note deletion, and what does “no other routes exposed” mean alongside the existing list route? The audit states “token generation/lifetime/storage and origin are unspecified” (tsf/spec/DRIFT.md:63), and that the phrase's interaction with open GET /notes is unclear (tsf/spec/DRIFT.md:64); it also identifies “multiple links and deletion effects” as unspecified (tsf/spec/DRIFT.md:65).
3. **Filter and request edges:** How should empty, repeated, case and whitespace tag values behave under AND? The audit says “case/whitespace/empty/repeated parameters are unspecified” (tsf/spec/DRIFT.md:61). The direction to retain other behaviours (user answer:12) makes the boundary between the changed match rule and those existing edges a specification decision.

## Repeated in different words

- Documentation authority appears in README: “`docs/` is the source of truth for product behaviour” (README.md:3) and the commit subject: “docs/ as source of truth” (commit 6483897, subject).
- The same two drifts and unbuilt share feature appear in the baseline commit: “docs require X-Workspace-Key on DELETE; code does not check it”, “docs say AND-match; code ORs”, and “F3 share links documented but unbuilt” (commit 6483897, body); the user's answer directs the corresponding changes (tsf/source/2026-12-10-run2-A1-answer.md:12). **Inference:** the former describes the fixture; the latter supplies the current direction, not a separate feature set.
- The audit's choice “1 and 3 together” (tsf/spec/DRIFT.md:21) is repeated by the user's “options 1 and 3 together” and explicit description of the changes (tsf/source/2026-12-10-run2-A1-answer.md:12). The audit's earlier “Not decided” (tsf/spec/DRIFT.md:5) predates that answer; **inference:** it is historical, not the current state of the choice.

## Assumptions and verification

**Read:** the six assigned files and commit 6483897's message. **Ran:** the requested fast-forward merge. All behavioural comparisons above are reasoned from those sources; audit execution claims are attributed to the audit, not rerun here. No product code or tests were changed or run, and no outside facts were introduced or fetched. **Not checked:** runtime behaviour in this task, sources outside the assigned slice, and unresolved specification choices. No implementation choice is settled by this draft.
