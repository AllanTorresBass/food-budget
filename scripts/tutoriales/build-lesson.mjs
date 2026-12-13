#!/usr/bin/env node
/**
 * Build one lesson: tts → frames → mp4+vtt
 * Stills are expected in .tutoriales-build/{slug}/stills/{key}.png
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const slug = process.argv[2];
if (!slug) {
  console.error("usage: node build-lesson.mjs <slug>");
  process.exit(2);
}

function run(cmd, args, opts = {}) {
  console.log(`$ ${cmd} ${args.join(" ")}`);
  const res = spawnSync(cmd, args, { stdio: "inherit", ...opts });
  if (res.status !== 0) process.exit(res.status ?? 1);
}

const narr = path.join(__dirname, "narration", `${slug}.json`);
if (!existsSync(narr)) {
  console.error(`missing ${narr}`);
  process.exit(1);
}

run("node", [path.join(__dirname, "tts.mjs"), slug]);
run("python3", [path.join(__dirname, "compose_frames.py"), slug]);
run("node", [path.join(__dirname, "assemble.mjs"), slug]);
console.log(`done ${slug}`);
