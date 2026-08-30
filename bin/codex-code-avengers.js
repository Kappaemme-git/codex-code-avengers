#!/usr/bin/env node

import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  console.log(`
Codex Code Avengers

Install the six-role AI code review superteam for Codex.

Usage:
  npx --yes codex-code-avengers@latest

Options:
  --help, -h   Show this help
`);
  process.exit(0);
}

console.log("Assembling Codex Code Avengers...");
const result = spawnSync(
  process.platform === "win32" ? "npx.cmd" : "npx",
  ["--yes", "skills", "add", "Kappaemme-git/codex-code-avengers", "-g", "-y", "--skill", "codex-code-avengers", "--agent", "codex"],
  { stdio: "inherit" }
);

if (result.error) {
  console.error(`Could not start the installer: ${result.error.message}`);
  process.exit(1);
}
process.exit(result.status ?? 1);
