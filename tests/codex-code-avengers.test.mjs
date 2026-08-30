import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = path.resolve(import.meta.dirname, "..");
const generator = path.join(root, "scripts", "generate_report.mjs");
const demoInput = path.join(root, "demo-input", "full-repository-review.json");
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "codex-code-avengers-"));
const reportPath = path.join(temp, "report.md");

const generated = spawnSync(process.execPath, [generator, demoInput, reportPath], { encoding: "utf8" });
assert.equal(generated.status, 0, generated.stderr);

const report = fs.readFileSync(reportPath, "utf8");
for (const expected of [
  "Codex Code Avengers",
  "CHANGES_REQUIRED",
  "NICK FURY",
  "IRON MAN",
  "CAPTAIN AMERICA",
  "BLACK WIDOW",
  "HULK",
  "THOR",
  "F-001",
  "False positives rejected",
  "Direct cross-examination ledger"
]) assert.ok(report.includes(expected), `report missing ${expected}`);

assert.ok(!/\bundefined\b|\bNaN\b|\[TODO|\[PLACEHOLDER/i.test(report));
assert.ok(report.split("\n").length < 260, "demo report should remain readable");

const input = JSON.parse(fs.readFileSync(demoInput, "utf8"));
input.verdict.value = "MERGE";
const invalidVerdict = path.join(temp, "invalid-verdict.json");
fs.writeFileSync(invalidVerdict, JSON.stringify(input), "utf8");
const rejectedVerdict = spawnSync(process.execPath, [generator, invalidVerdict, path.join(temp, "invalid.md")], { encoding: "utf8" });
assert.notEqual(rejectedVerdict.status, 0, "MERGE with a verified P1 must fail");

const selfVerified = JSON.parse(fs.readFileSync(demoInput, "utf8"));
selfVerified.findings[0].verifier = selfVerified.findings[0].owner;
const invalidVerifier = path.join(temp, "invalid-verifier.json");
fs.writeFileSync(invalidVerifier, JSON.stringify(selfVerified), "utf8");
const rejectedVerifier = spawnSync(process.execPath, [generator, invalidVerifier, path.join(temp, "self.md")], { encoding: "utf8" });
assert.notEqual(rejectedVerifier.status, 0, "a reviewer must not verify their own finding");

const skill = fs.readFileSync(path.join(root, "SKILL.md"), "utf8");
for (const invariant of [
  "iron_man",
  "captain_america",
  "black_widow",
  "hulk",
  "thor",
  "read-only",
  "directly",
  "DISMISSED",
  "FULL_REPOSITORY_REVIEW"
]) assert.ok(skill.includes(invariant), `SKILL.md missing invariant: ${invariant}`);

console.log("Codex Code Avengers tests passed.");
