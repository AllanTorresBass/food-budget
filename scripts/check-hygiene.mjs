#!/usr/bin/env node
import { spawnSync } from "node:child_process";

function rg(pattern) {
  return spawnSync(
    "rg",
    [
      "-n",
      pattern,
      "-g",
      "*.ts",
      "-g",
      "*.tsx",
      "-g",
      "!node_modules/**",
      "-g",
      "!.next/**",
      "-g",
      "!scripts/**",
      "-g",
      "!src/lib/logger.ts",
      "src",
    ],
    { encoding: "utf8" },
  );
}

let failed = false;

function check(label, pattern) {
  const result = rg(pattern);
  if (result.status === 0 && result.stdout.trim()) {
    console.error(`\n[P0] ${label}:\n${result.stdout}`);
    failed = true;
    return;
  }
  if (result.status !== 0 && result.status !== 1) {
    console.error(`[error] rg failed for ${label}: ${result.stderr || result.error}`);
    failed = true;
    return;
  }
  console.log(`[ok] ${label}`);
}

check("console.* usage", String.raw`console\.(log|warn|error|info|debug)\(`);
check("any / as any", String.raw`:\s*any\b|as any`);

if (failed) {
  console.error("Hygiene check failed. See .cursor/rules/code-review.mdc");
  process.exit(1);
}

console.log("Hygiene check passed.");
