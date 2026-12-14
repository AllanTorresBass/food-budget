#!/usr/bin/env node
import { spawnSync } from "node:child_process";

function rg(pattern, { paths = ["src"], globs = [] } = {}) {
  const args = [
    "-n",
    pattern,
    ...globs.flatMap((g) => ["-g", g]),
    "-g",
    "!node_modules/**",
    "-g",
    "!.next/**",
    ...paths,
  ];
  return spawnSync("rg", args, { encoding: "utf8" });
}

let failed = false;

function check(label, pattern, options) {
  const result = rg(pattern, options);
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

check("console.* usage", String.raw`console\.(log|warn|error|info|debug)\(`, {
  paths: ["src"],
  globs: ["*.ts", "*.tsx", "!src/lib/logger.ts"],
});

check("any / as any", String.raw`:\s*any\b|as any`, {
  paths: ["src"],
  globs: ["*.ts", "*.tsx"],
});

check(
  "architecture: pages/components must not import costing-store (use hooks)",
  String.raw`from ["']@/lib/data/costing-store["']`,
  {
    paths: ["src/app", "src/components"],
    globs: ["*.ts", "*.tsx", "!src/app/layout.tsx"],
  },
);

check(
  "architecture: useCostingStore only inside hooks/data",
  String.raw`useCostingStore`,
  {
    paths: ["src"],
    globs: ["*.ts", "*.tsx", "!src/hooks/**", "!src/lib/data/**"],
  },
);

check(
  "architecture: UI must not import @/db (Endpoint/Data only)",
  String.raw`from ["']@/db(?:/[^"']*)?["']`,
  {
    paths: ["src/app", "src/components"],
    globs: ["*.ts", "*.tsx", "!src/app/api/**"],
  },
);

check(
  "architecture: services must not import hooks/pages/components",
  String.raw`from ["']@/(hooks|components|app)/`,
  {
    paths: ["src/lib/services"],
    globs: ["*.ts", "*.tsx"],
  },
);

// Value imports of formulas in UI (type-only `import type …` is allowed).
{
  const result = spawnSync(
    "rg",
    [
      "-n",
      "--pcre2",
      String.raw`^import(?!\s+type\b).*(from ["']@/lib/formulas["'])`,
      "-g",
      "*.ts",
      "-g",
      "*.tsx",
      "-g",
      "!src/app/api/**",
      "src/app",
      "src/components",
    ],
    { encoding: "utf8" },
  );
  if (result.status === 0 && result.stdout.trim()) {
    console.error(
      `\n[P0] architecture: UI must not value-import @/lib/formulas (use hooks/services):\n${result.stdout}`,
    );
    failed = true;
  } else if (result.status !== 0 && result.status !== 1) {
    console.error(`[error] rg failed for formulas UI ban: ${result.stderr || result.error}`);
    failed = true;
  } else {
    console.log("[ok] architecture: UI must not value-import @/lib/formulas (use hooks/services)");
  }
}

check(
  "architecture: feature components must not import useCosting god-hook",
  String.raw`from ["']@/hooks/use-costing["']`,
  {
    paths: ["src/components"],
    globs: ["*.ts", "*.tsx"],
  },
);

if (failed) {
  console.error("Hygiene check failed. See .cursor/rules/code-review.mdc");
  process.exit(1);
}

console.log("Hygiene check passed.");
