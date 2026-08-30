# Collaboration and cross-examination protocol

The review must show real direct specialist communication. NICK FURY is a commander, not a message relay.

## Roster message

Every wave receives:

- review ID and mode;
- repository, target, and comparison base;
- included/excluded paths and dirty-worktree snapshot;
- peer canonical addresses;
- assigned dimension and read-only boundary;
- safe commands and evidence location;
- expected direct recipient and closeout format.

## FINDING_CANDIDATE

```text
ID: CANDIDATE-<agent>-<number>
FROM:
TO:
MODE:
SEVERITY_PROPOSED: P0 | P1 | P2 | P3
LOCATION: path:line
CLAIM:
IMPACT:
PRECONDITIONS:
EVIDENCE:
REPRODUCTION:
CONFIDENCE:
REQUESTED_VERIFICATION:
```

The candidate is not yet a confirmed defect.

## CHALLENGE_RESPONSE

The verifier replies directly:

```text
ID:
TYPE: VERIFIED | SUPPORTED | CHALLENGED | DISMISSED
EVIDENCE:
SEVERITY_ASSESSMENT:
LIMITATIONS:
NEXT_ACTION:
```

If challenged, the originator may provide stronger evidence, narrow the claim, reduce severity, mark `UNVERIFIED`, withdraw it, or demonstrate why the challenge is invalid.

## Required interaction edges

- IRON MAN ↔ CAPTAIN AMERICA for architecture versus correctness.
- IRON MAN ↔ THOR for design versus production impact.
- CAPTAIN AMERICA ↔ HULK for contracts and runtime behavior.
- BLACK WIDOW ↔ HULK for exploit reproduction.
- BLACK WIDOW ↔ THOR for security impact and operational assumptions.
- HULK → originator for every runtime confirmation or rejection.

Not every edge needs a defect, but every specialist must send or answer at least one direct technical message during a full-team review.

When concurrency prevents a handoff, keep the candidate pending and schedule a micro-wave with the originating reviewer and verifier active together. A failed delivery attempt does not satisfy the edge, and NICK FURY must not relay the technical content as a substitute.

## Deduplication

When multiple candidates share the same root cause:

1. keep one stable finding ID;
2. credit all contributing reviewers;
3. preserve the strongest evidence;
4. describe distinct impacts without duplicating remediation;
5. choose severity from the most credible reachable impact, not the loudest reviewer.

## Disagreement

Evidence wins. Reviewers may disagree about likelihood, impact, or proposed remediation. NICK FURY records material dissent and may lower confidence, but cannot turn an unverified claim into a verified finding.

## Closeout

Every specialist sends NICK FURY a `ROLE_CLOSEOUT` with reviewed scope, verified findings, dismissed candidates, commands/evidence, limitations, and recommended verdict. NICK FURY checks the direct-message ledger before closing.
