# Review modes and scope

Choose the smallest mode that answers the user's decision. All modes are read-only and produce the same evidence-backed report shape.

## DIFF_REVIEW

Use for a pull request, current working tree, staged changes, branch, commit range, or patch.

1. Resolve the repository root and record existing dirty files.
2. Determine the intended base from the user's request, PR metadata, upstream branch, or repository default.
3. Compute the merge base and inspect both the diff and affected callers, consumers, tests, schemas, and configuration.
4. Review behavior outside the changed lines when it forms part of the blast radius.
5. Distinguish defects introduced by the change from pre-existing issues.

Do not report an unrelated repository problem as a PR blocker unless the change activates or worsens it.

## FULL_REPOSITORY_REVIEW

Use when the user requests a general, complete, overall, or repository-wide review.

Build a coverage map before deep inspection:

- entry points and public interfaces;
- authentication, authorization, payment, upload, and data boundaries;
- stateful workflows, background jobs, queues, and scheduled work;
- persistence, migrations, caches, and external integrations;
- high-churn and high-complexity areas;
- configuration, deployment, observability, and error handling;
- test layout and major untested paths.

Exclude dependency, build, coverage, generated, vendored, snapshot, and fixture trees unless a finding depends on them. For large repositories, state which subsystems received deep, sampled, or inventory-only coverage. Never equate a risk-based review with line-by-line proof.

## TARGETED_REVIEW

Use for named files, folders, features, subsystems, or user journeys. Inspect direct dependencies and consumers when required to evaluate behavior, but do not silently expand into a whole-repository audit.

## PRE_RELEASE_REVIEW

Review the release delta plus critical production paths. Include:

- relevant tests and build/type/lint checks;
- configuration and environment assumptions;
- migrations and backward compatibility;
- authentication, permissions, data loss, and rollback risk;
- timeouts, retries, monitoring, and failure visibility;
- open P0/P1 findings and release blockers.

Do not deploy, publish, migrate, or change release state.

## RISK_REVIEW

Deepen the requested dimension while keeping the rest of the team active for cross-checking. Examples:

- security: trust boundaries and exploitability;
- performance: asymptotic and workload-specific bottlenecks;
- reliability: concurrency, retries, partial failure, and recovery;
- correctness: contracts, invariants, state transitions, and regressions;
- maintainability: architecture, coupling, ownership, and change cost.

The focused reviewer leads, but another specialist must verify any material finding.
