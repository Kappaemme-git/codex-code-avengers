# Evidence, severity, and verdict rules

## Finding states

- `VERIFIED` — independently reproduced or confirmed by exact code/data-flow evidence from another reviewer.
- `SUPPORTED` — strong repository-specific evidence exists, but full execution is unsafe or unavailable; another reviewer agrees with the path and impact.
- `UNVERIFIED` — plausible material risk that could not be independently confirmed.
- `DISMISSED` — evidence disproved the claim, showed it was unreachable, duplicated another root cause, or reduced it to a non-actionable preference.

Only `VERIFIED` and `SUPPORTED` findings drive the main verdict. `UNVERIFIED` items affect confidence and limitations. `DISMISSED` items appear only when useful to show false-positive filtering.

## Severity

### P0 — Critical

Credible immediate risk of remote compromise, broad sensitive-data exposure, irreversible data loss, catastrophic financial impact, or release-wide outage with no practical containment.

P0 requires independent verification. When safe reproduction is impossible, require a complete attacker/failure path and label any remaining assumption.

### P1 — High

Material correctness, security, reliability, compatibility, or performance defect likely to affect real users or block a safe release. Examples include authorization bypass, common-path crash, corrupt migration, broken contract, or severe regression.

### P2 — Medium

Real but bounded issue with a workaround, limited reach, moderate degradation, incomplete resilience, meaningful test gap, or maintainability cost likely to cause future defects.

### P3 — Low

Small robustness, clarity, diagnostic, or localized maintainability improvement with concrete value. Do not use P3 for personal style preferences.

## Evidence quality

Prefer, in order:

1. repeatable focused test or command output;
2. existing failing repository test tied to the reviewed path;
3. exact static control/data-flow trace with reachable preconditions;
4. repository-specific contract or documented invariant;
5. credible operational evidence from configuration and call paths.

Avoid claims based only on generic best practice, a tool warning without inspection, imagined traffic, or a missing test with no corresponding risk.

## Verdict matrix

- `BLOCK`: at least one VERIFIED/SUPPORTED P0, credible data-loss/exploit path, or unsafe release condition.
- `CHANGES_REQUIRED`: at least one VERIFIED/SUPPORTED P1, relevant failing required check, or material contract gap.
- `MERGE_WITH_WARNINGS`: no P0/P1, but P2/P3 findings, unverified risks, incomplete relevant execution, or bounded coverage limitations remain.
- `MERGE`: no verified material issue in scope, relevant checks pass, and evidence coverage is adequate for the stated confidence.

A full-repository `MERGE` means the reviewed scope appears healthy; it is not a guarantee that every line is defect-free.

## Confidence

- `high`: strong scope coverage, relevant tests executed, critical paths inspected, and material findings independently verified.
- `medium`: useful evidence with explicit sampling, unavailable checks, or environmental gaps.
- `low`: major scope, execution, or context limitations prevent a strong decision.
