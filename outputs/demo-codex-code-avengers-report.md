# Codex Code Avengers — Review Report

> **Verdict: CHANGES_REQUIRED · Confidence: HIGH**

| Review | Mode | Target | Base | Generated |
| --- | --- | --- | --- | --- |
| REV-DEMO-001 | FULL_REPOSITORY_REVIEW | Demo collaboration API | Not applicable | 2026-08-30 |

## NICK FURY brief

The core is understandable and tested, but one verified authorization bypass must be fixed before release; two bounded scalability and contract risks should follow.

**Repository:** `/tmp/collaboration-api`

**Reviewed code:** A small Node.js API that lets authenticated users read and update shared workspace records.

## Scope and coverage

### Included

- `src/http`
- `src/services`
- `src/storage`
- `tests`

### Excluded

- `node_modules`
- `coverage`
- `generated API fixtures`

### Coverage map

| Area | Depth | Evidence |
| --- | --- | --- |
| HTTP and authorization paths | deep | Route, middleware, service calls, and negative-path tests inspected |
| Storage and batch processing | deep | Repository implementations and workload loops inspected |
| CLI administration tools | inventory-only | Out of the public request path; commands not executed |

### Limitations

- No production database was available; storage behavior was tested against the repository adapter.
- The demo repository is synthetic and exists only to demonstrate report structure.

## Avengers assembled

| Avenger | Role | Status | Contribution |
| --- | --- | --- | --- |
| NICK FURY | Review Commander | COMPLETE | Mapped the repository, scheduled both waves, deduplicated findings, and issued the evidence-backed verdict. |
| IRON MAN | Architecture Reviewer | COMPLETE | Traced HTTP-to-storage data flow and verified the batch-processing design risk with THOR. |
| CAPTAIN AMERICA | Quality Reviewer | COMPLETE | Reviewed service contracts, validation consistency, error behavior, and test quality. |
| BLACK WIDOW | Security Reviewer | COMPLETE | Traced workspace identifiers through authorization and opened the ownership-bypass candidate. |
| HULK | Adversarial Tester | COMPLETE | Reproduced the authorization bypass and rejected one token-comparison false positive. |
| THOR | Reliability Reviewer | COMPLETE | Confirmed unbounded batch concurrency and assessed failure visibility and operational impact. |

## Strengths worth preserving

- HTTP handlers are thin and delegate business behavior to explicit services.
- The repository already has focused unit tests for normal workspace operations.
- Storage access is isolated behind one adapter, making the confirmed fixes local.

## Findings

| ID | Severity | State | Finding | Location |
| --- | --- | --- | --- | --- |
| F-001 | P1 | VERIFIED | Workspace update trusts a caller-supplied workspace ID | `src/http/update-workspace.js:42` |
| F-002 | P2 | VERIFIED | Batch export starts every storage read concurrently | `src/services/export-workspaces.js:28` |
| F-003 | P2 | SUPPORTED | Workspace-name rules differ between create and update | `src/services/update-workspace.js:17` |
| R-001 | P2 | UNVERIFIED | Export retries may duplicate an external delivery | `src/services/deliver-export.js:51` |

### P1 · F-001 — Workspace update trusts a caller-supplied workspace ID

**Owner:** BLACK WIDOW  
**Verifier:** HULK  
**State:** VERIFIED  
**Location:** `src/http/update-workspace.js:42`

**Impact:** Any authenticated user who knows another workspace ID can update that workspace without membership verification.

**Evidence:** The route passes req.body.workspaceId directly to updateWorkspace; the service loads by ID and never checks the authenticated user's membership.

**Reproduction:** Focused request with user A's token and workspace B's ID returned 200 and changed workspace B; HULK repeated it twice against a fresh fixture.

**Recommended correction:** Resolve the workspace through the authenticated membership context and add a negative cross-tenant regression test.

### P2 · F-002 — Batch export starts every storage read concurrently

**Owner:** THOR  
**Verifier:** IRON MAN  
**State:** VERIFIED  
**Location:** `src/services/export-workspaces.js:28`

**Impact:** Large accounts can exhaust the database pool and increase latency for unrelated requests.

**Evidence:** The service maps the complete workspace list into Promise.all without a concurrency bound; the adapter uses one connection per read.

**Reproduction:** A 500-workspace fixture reached 500 concurrent adapter reads, while the configured pool limit is 20.

**Recommended correction:** Process reads through a bounded concurrency queue aligned with the storage pool and preserve result ordering.

### P2 · F-003 — Workspace-name rules differ between create and update

**Owner:** CAPTAIN AMERICA  
**Verifier:** IRON MAN  
**State:** SUPPORTED  
**Location:** `src/services/update-workspace.js:17`

**Impact:** Existing records can enter a state the create path rejects, complicating downstream assumptions and future migrations.

**Evidence:** Create rejects blank and over-80-character names through validateWorkspaceName; update performs only a truthiness check.

**Reproduction:** Static contract comparison confirmed two separate validation paths; integration execution was unnecessary for the reachable mismatch.

**Recommended correction:** Use the shared workspace-name validator in both create and update paths and add table-driven contract tests.

### P2 · R-001 — Export retries may duplicate an external delivery

**Owner:** THOR  
**Verifier:** BLACK WIDOW  
**State:** UNVERIFIED  
**Location:** `src/services/deliver-export.js:51`

**Impact:** A timeout after remote acceptance could trigger a duplicate customer notification.

**Evidence:** The retry loop has no visible idempotency key, but the external provider's deduplication behavior is not represented in the repository.

**Reproduction:** Provider sandbox and contract documentation were unavailable, so the end-to-end condition could not be confirmed.

**Recommended correction:** Confirm the provider contract and add an explicit idempotency key if remote delivery is not already deduplicated.

## False positives rejected

| Candidate | Proposed by | Challenged by | Reason dismissed |
| --- | --- | --- | --- |
| D-001 | BLACK WIDOW | HULK | Dismissed after tracing compareToken to the framework's constant-time native verifier; the apparent string comparison exists only in a test helper. |

## Checks and reproducible evidence

| Command | Result | Evidence |
| --- | --- | --- |
| `npm test` | PASS | 64 existing tests passed. |
| `node /tmp/repro-cross-workspace-update.mjs` | FAIL — defect reproduced | Unauthorized update returned 200 and persisted the changed name. |
| `node /tmp/measure-export-concurrency.mjs` | FAIL — risk reproduced | Peak concurrent storage reads: 500; configured pool limit: 20. |

## Direct cross-examination ledger

| From | To | Item | Challenge | Outcome |
| --- | --- | --- | --- | --- |
| BLACK WIDOW | HULK | F-001 | Reproduce a cross-tenant update using only public request inputs. | VERIFIED at P1 with repeatable state change. |
| THOR | IRON MAN | F-002 | Confirm whether another architectural layer already bounds concurrency. | VERIFIED; no limiter exists before the storage adapter. |
| CAPTAIN AMERICA | IRON MAN | F-003 | Trace whether update intentionally has a different public contract. | SUPPORTED; API documentation defines one shared name constraint. |
| BLACK WIDOW | HULK | D-001 | Trace and exercise the production token comparison path. | DISMISSED; the suspected comparison is unreachable in production. |
| THOR | BLACK WIDOW | R-001 | Determine whether duplicate delivery has customer or privacy impact. | UNVERIFIED pending the external provider contract. |

## Prioritized remediation

| Priority | Finding | Action | Effort |
| --- | --- | --- | --- |
| 1 | F-001 | Enforce membership-derived workspace access and add a cross-tenant negative test. | small |
| 2 | F-002 | Bound export concurrency to storage capacity and benchmark the result. | medium |
| 3 | F-003 | Unify workspace-name validation and add contract tests. | small |
| 4 | R-001 | Resolve provider idempotency behavior before changing the retry path. | investigation |

## Recommended next move

Fix F-001 first, then run a targeted Codex Code Avengers review of authorization and regression evidence before release.

---

_This is an evidence-backed review of the stated scope, not a guarantee that the code is defect-free or secure under every condition._

