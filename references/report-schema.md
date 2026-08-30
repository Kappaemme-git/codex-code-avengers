# Report input schema

The generator accepts one JSON object.

```json
{
  "review": {
    "id": "REV-001",
    "generatedAt": "2026-08-30",
    "mode": "DIFF_REVIEW",
    "target": "feature/auth-hardening",
    "repository": "/absolute/repository/path",
    "base": "main@abc123",
    "summary": "What the code or change does"
  },
  "verdict": {
    "value": "CHANGES_REQUIRED",
    "confidence": "high",
    "rationale": "One concise evidence-backed decision"
  },
  "scope": {
    "included": ["src/auth", "tests/auth"],
    "excluded": ["vendor", "generated"],
    "coverage": [
      {"area": "Authentication", "depth": "deep", "evidence": "routes, middleware, tests"}
    ],
    "limitations": ["Integration environment unavailable"]
  },
  "roster": [
    {"agent": "NICK FURY", "role": "Review Commander", "status": "COMPLETE", "contribution": "..."}
  ],
  "strengths": ["A concrete implementation strength"],
  "findings": [
    {
      "id": "F-001",
      "severity": "P1",
      "status": "VERIFIED",
      "title": "Short title",
      "owner": "BLACK WIDOW",
      "verifier": "HULK",
      "location": "src/auth/session.ts:84",
      "impact": "Concrete user or system impact",
      "evidence": "Exact repository-specific evidence",
      "reproduction": "Command or steps, or why execution was unsafe",
      "recommendation": "Minimal outcome-focused remediation"
    }
  ],
  "checks": [
    {"command": "npm test", "result": "PASS", "evidence": "42 tests passed"}
  ],
  "crossExamination": [
    {"from": "BLACK WIDOW", "to": "HULK", "item": "F-001", "challenge": "Verify bypass", "outcome": "VERIFIED"}
  ],
  "remediation": [
    {"priority": "1", "finding": "F-001", "action": "Enforce ownership server-side", "effort": "small"}
  ],
  "nextStep": "Fix F-001 and rerun focused review"
}
```

## Required constraints

- `review.mode`: `DIFF_REVIEW`, `FULL_REPOSITORY_REVIEW`, `TARGETED_REVIEW`, `PRE_RELEASE_REVIEW`, or `RISK_REVIEW`.
- `verdict.value`: `MERGE`, `MERGE_WITH_WARNINGS`, `CHANGES_REQUIRED`, or `BLOCK`.
- `verdict.confidence`: `high`, `medium`, or `low`.
- Include all six roster entries and actual contributions.
- `findings[].severity`: `P0`, `P1`, `P2`, or `P3`.
- `findings[].status`: `VERIFIED`, `SUPPORTED`, `UNVERIFIED`, or `DISMISSED`.
- Every non-dismissed finding needs a precise location, impact, evidence, and recommendation.
- VERIFIED findings require an independent `verifier` different from `owner`.
- Do not use `MERGE` with a VERIFIED/SUPPORTED P0 or P1.
- Do not use `MERGE_WITH_WARNINGS` with a VERIFIED/SUPPORTED P0 or P1.
- `checks` must record exact commands and honest outcomes, including checks that could not run.
- `crossExamination` must describe observed direct interactions, never invented messages.
- Empty arrays are allowed when honest; missing required sections are not.
