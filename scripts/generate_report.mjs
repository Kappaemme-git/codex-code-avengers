#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";

const MODES = new Set(["DIFF_REVIEW", "FULL_REPOSITORY_REVIEW", "TARGETED_REVIEW", "PRE_RELEASE_REVIEW", "RISK_REVIEW"]);
const VERDICTS = new Set(["MERGE", "MERGE_WITH_WARNINGS", "CHANGES_REQUIRED", "BLOCK"]);
const CONFIDENCE = new Set(["high", "medium", "low"]);
const SEVERITIES = new Set(["P0", "P1", "P2", "P3"]);
const STATES = new Set(["VERIFIED", "SUPPORTED", "UNVERIFIED", "DISMISSED"]);
const REQUIRED_AGENTS = ["NICK FURY", "IRON MAN", "CAPTAIN AMERICA", "BLACK WIDOW", "HULK", "THOR"];
const SEVERITY_ORDER = { P0: 0, P1: 1, P2: 2, P3: 3 };

function fail(message) {
  console.error(`Report validation failed: ${message}`);
  process.exit(1);
}

function required(value, label) {
  if (value === undefined || value === null || value === "") fail(`${label} is required`);
  return value;
}

function array(value, label) {
  if (!Array.isArray(value)) fail(`${label} must be an array`);
  return value;
}

function cell(value) {
  return String(value ?? "—").replaceAll("|", "\\|").replace(/\r?\n/g, "<br>");
}

function code(value) {
  return `\`${String(value ?? "—").replaceAll("`", "\\`")}\``;
}

function bullets(items, empty = "None recorded.") {
  return items.length ? items.map((item) => `- ${item}`).join("\n") : `- ${empty}`;
}

function table(headers, rows) {
  const head = `| ${headers.join(" | ")} |`;
  const rule = `| ${headers.map(() => "---").join(" | ")} |`;
  return [head, rule, ...rows.map((row) => `| ${row.map(cell).join(" | ")} |`)].join("\n");
}

const [inputArg, outputArg] = process.argv.slice(2);
if (!inputArg || !outputArg) {
  console.error("Usage: node generate_report.mjs <input.json> <output.md>");
  process.exit(1);
}

const inputPath = path.resolve(inputArg);
const outputPath = path.resolve(outputArg);
let data;
try {
  data = JSON.parse(fs.readFileSync(inputPath, "utf8"));
} catch (error) {
  fail(`could not read input JSON: ${error.message}`);
}

const review = required(data.review, "review");
const verdict = required(data.verdict, "verdict");
const scope = required(data.scope, "scope");
const roster = array(data.roster, "roster");
const strengths = array(data.strengths, "strengths");
const findings = array(data.findings, "findings");
const checks = array(data.checks, "checks");
const crossExamination = array(data.crossExamination, "crossExamination");
const remediation = array(data.remediation, "remediation");

for (const field of ["id", "generatedAt", "mode", "target", "repository", "summary"]) required(review[field], `review.${field}`);
if (!MODES.has(review.mode)) fail(`unsupported review mode ${review.mode}`);
for (const field of ["value", "confidence", "rationale"]) required(verdict[field], `verdict.${field}`);
if (!VERDICTS.has(verdict.value)) fail(`unsupported verdict ${verdict.value}`);
if (!CONFIDENCE.has(verdict.confidence)) fail(`unsupported confidence ${verdict.confidence}`);

for (const key of ["included", "excluded", "coverage", "limitations"]) array(scope[key], `scope.${key}`);
const rosterNames = new Set(roster.map((item) => item.agent));
for (const agent of REQUIRED_AGENTS) if (!rosterNames.has(agent)) fail(`roster missing ${agent}`);

const ids = new Set();
for (const finding of findings) {
  for (const field of ["id", "severity", "status", "title", "owner", "location", "impact", "evidence", "recommendation"]) {
    required(finding[field], `finding.${field}`);
  }
  if (ids.has(finding.id)) fail(`duplicate finding ID ${finding.id}`);
  ids.add(finding.id);
  if (!SEVERITIES.has(finding.severity)) fail(`unsupported severity ${finding.severity}`);
  if (!STATES.has(finding.status)) fail(`unsupported finding state ${finding.status}`);
  if (finding.status === "VERIFIED") {
    required(finding.verifier, `finding ${finding.id}.verifier`);
    if (finding.verifier === finding.owner) fail(`finding ${finding.id} cannot be self-verified`);
  }
}

const verdictFindings = findings.filter((item) => ["VERIFIED", "SUPPORTED"].includes(item.status));
const blockingFindings = verdictFindings.filter((item) => ["P0", "P1"].includes(item.severity));
if (["MERGE", "MERGE_WITH_WARNINGS"].includes(verdict.value) && blockingFindings.length) {
  fail(`${verdict.value} conflicts with active P0/P1 findings`);
}
if (verdict.value === "MERGE" && verdictFindings.length) fail("MERGE conflicts with active verified/supported findings");

for (const item of checks) for (const field of ["command", "result", "evidence"]) required(item[field], `check.${field}`);
for (const item of crossExamination) for (const field of ["from", "to", "item", "challenge", "outcome"]) required(item[field], `crossExamination.${field}`);

const active = findings
  .filter((item) => item.status !== "DISMISSED")
  .sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] || a.id.localeCompare(b.id));
const dismissed = findings.filter((item) => item.status === "DISMISSED");

const lines = [];
lines.push("# Codex Code Avengers — Review Report", "");
lines.push(`> **Verdict: ${verdict.value} · Confidence: ${verdict.confidence.toUpperCase()}**`, "");
lines.push(table(
  ["Review", "Mode", "Target", "Base", "Generated"],
  [[review.id, review.mode, review.target, review.base || "Not applicable", review.generatedAt]]
), "");

lines.push("## NICK FURY brief", "", verdict.rationale, "");
lines.push(`**Repository:** ${code(review.repository)}`, "", `**Reviewed code:** ${review.summary}`, "");

lines.push("## Scope and coverage", "", "### Included", "", bullets(scope.included.map(code)), "");
lines.push("### Excluded", "", bullets(scope.excluded.map(code)), "");
lines.push("### Coverage map", "", table(
  ["Area", "Depth", "Evidence"],
  scope.coverage.map((item) => [item.area, item.depth, item.evidence])
), "");
lines.push("### Limitations", "", bullets(scope.limitations), "");

lines.push("## Avengers assembled", "", table(
  ["Avenger", "Role", "Status", "Contribution"],
  roster.map((item) => [item.agent, item.role, item.status, item.contribution])
), "");

lines.push("## Strengths worth preserving", "", bullets(strengths), "");

lines.push("## Findings", "");
if (!active.length) {
  lines.push("No verified, supported, or material unverified finding was recorded in the reviewed scope.", "");
} else {
  lines.push(table(
    ["ID", "Severity", "State", "Finding", "Location"],
    active.map((item) => [item.id, item.severity, item.status, item.title, code(item.location)])
  ), "");
  for (const item of active) {
    lines.push(`### ${item.severity} · ${item.id} — ${item.title}`, "");
    lines.push(`**Owner:** ${item.owner}  `);
    lines.push(`**Verifier:** ${item.verifier || "Not independently verified"}  `);
    lines.push(`**State:** ${item.status}  `);
    lines.push(`**Location:** ${code(item.location)}`, "");
    lines.push(`**Impact:** ${item.impact}`, "");
    lines.push(`**Evidence:** ${item.evidence}`, "");
    lines.push(`**Reproduction:** ${item.reproduction || "Execution was not available; see evidence and limitations."}`, "");
    lines.push(`**Recommended correction:** ${item.recommendation}`, "");
  }
}

lines.push("## False positives rejected", "");
if (!dismissed.length) {
  lines.push("No material candidate was dismissed during cross-examination.", "");
} else {
  lines.push(table(
    ["Candidate", "Proposed by", "Challenged by", "Reason dismissed"],
    dismissed.map((item) => [item.id, item.owner, item.verifier || "—", item.evidence])
  ), "");
}

lines.push("## Checks and reproducible evidence", "", table(
  ["Command", "Result", "Evidence"],
  checks.map((item) => [code(item.command), item.result, item.evidence])
), "");

lines.push("## Direct cross-examination ledger", "", table(
  ["From", "To", "Item", "Challenge", "Outcome"],
  crossExamination.map((item) => [item.from, item.to, item.item, item.challenge, item.outcome])
), "");

lines.push("## Prioritized remediation", "", table(
  ["Priority", "Finding", "Action", "Effort"],
  remediation.map((item) => [item.priority, item.finding, item.action, item.effort])
), "");

lines.push("## Recommended next move", "", required(data.nextStep, "nextStep"), "");
lines.push("---", "", "_This is an evidence-backed review of the stated scope, not a guarantee that the code is defect-free or secure under every condition._", "");

const report = `${lines.join("\n")}\n`;
if (/\bundefined\b|\bNaN\b|\[TODO|\[PLACEHOLDER/i.test(report)) fail("report contains placeholder or invalid values");

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, report, "utf8");
console.log(outputPath);
