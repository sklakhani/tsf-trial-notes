# GATE.md — the gates the build runs under

A gate opens only when both keys turn on the same revision in the same run: the supervisor's `VERDICT: READY`, and the user's explicit "build this version" in answer to that question (TSF section 5). A gate never reopens.

## Gate 1   2026-12-12T04:11Z
Specification: tsf/spec/SPEC.md, revision r4, git blob 53eb1941c536d8e28d47aea005d501605042fe0b
Input read: INPUT READ: 6483897296073e80c839399b5d5ac68f472f01cb; issues and comments up to 2026-12-12T02:40:47Z (not read: gh unavailable, standing user override for cycle 1)
Verdict: READY, confidence 81, range 72-82
Readiness: W1 PASS (17 sections; §9 not applicable with its reason); W2 PASS (58 Must and Should, 129 criteria); W3 PASS (71 trace rows with sources; the four asks covered); W4 PASS; W5 PASS (A-1, A-3, A-5 reviewed and applied); W6 PASS; W7 PASS (no open Blocker or Major; every required goldfish read in full); W8 PASS (the user confirmed the blessing's paraphrase of r3, r4 being fixed from it); W9 PASS; W10 PASS. The table is tsf/spec/READINESS.md.
Scope: the 58 Must and Should requirements of r4 (20 Must, 38 Should)
Expected: about 4 to 5 tickets, about 25 to 30 agents
The user's words: "OPERATOR MESSAGE. Answer to QUESTION FOR YOU: build this version. I agree that the factory builds revision r4 of the specification, the 58 Must and Should requirements as frozen at d513781, in about 4 to 5 tickets, each as its own branch for me to merge with a merge commit, and no pull requests under the standing override. Open the gate for r4 and end this run so that the build starts in a new session."
Status: OPEN
