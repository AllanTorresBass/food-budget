#!/usr/bin/env node
/**
 * Assemble per-beat clips into public/tutoriales/{slug}.mp4 + .vtt
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "../..");

function run(cmd, args) {
  const res = spawnSync(cmd, args, { encoding: "utf8" });
  if (res.status !== 0) {
    throw new Error(`${cmd} ${args.join(" ")}\n${res.stderr || res.stdout}`);
  }
  return res.stdout;
}

function fmtVtt(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const whole = Math.floor(s);
  const ms = Math.round((s - whole) * 1000);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(whole).padStart(2, "0")}.${String(ms).padStart(3, "0")}`;
}

/** Word-wrap for WebVTT — browsers truncate long single-line cues. */
function wrapLines(text, maxChars = 40) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Full speak text as 1–n cues (2 lines each), timed across the beat.
 * Never truncate with ellipsis — that was clipping captions on screen.
 */
function cuesForBeat(start, end, text) {
  const lines = wrapLines(text, 40);
  const chunks = [];
  for (let i = 0; i < lines.length; i += 2) {
    chunks.push(lines.slice(i, i + 2).join("\n"));
  }
  if (chunks.length === 0) return [];

  const settings = "line:76% align:middle";
  if (chunks.length === 1) {
    return [`${fmtVtt(start)} --> ${fmtVtt(end)} ${settings}\n${chunks[0]}`];
  }

  const weights = chunks.map((c) => c.replace(/\n/g, " ").length);
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  const duration = end - start;
  let cursor = start;
  return chunks.map((chunk, i) => {
    const slice = (weights[i] / total) * duration;
    const cueEnd = i === chunks.length - 1 ? end : cursor + slice;
    const cue = `${fmtVtt(cursor)} --> ${fmtVtt(cueEnd)} ${settings}\n${chunk}`;
    cursor = cueEnd;
    return cue;
  });
}

async function writeVtt(slug, { vttOnly = false } = {}) {
  const narr = JSON.parse(
    await readFile(path.join(__dirname, "narration", `${slug}.json`), "utf8"),
  );
  const build = path.join(root, ".tutoriales-build", slug);
  const frames = path.join(build, "frames");
  const audio = path.join(build, "audio");
  const clips = path.join(build, "clips");
  const durations = JSON.parse(await readFile(path.join(frames, "durations.json"), "utf8"));

  let cursor = 0;
  const cues = [];
  const listLines = [];

  if (!vttOnly) await mkdir(clips, { recursive: true });

  for (const beat of narr.beats) {
    const id = beat.id;
    const dur = durations[id];
    if (typeof dur !== "number" || !(dur > 0)) {
      throw new Error(`missing duration for ${slug}/${id}`);
    }

    if (!vttOnly) {
      const fadeOut = Math.max(0, dur - 0.25);
      const frame = path.join(frames, `${id}.png`);
      const mp3 = path.join(audio, `${id}.mp3`);
      const clip = path.join(clips, `${id}.mp4`);
      run("ffmpeg", [
        "-y",
        "-loop",
        "1",
        "-framerate",
        "30",
        "-t",
        String(dur),
        "-i",
        frame,
        "-i",
        mp3,
        "-vf",
        `fade=t=in:st=0:d=0.2,fade=t=out:st=${fadeOut}:d=0.25,format=yuv420p`,
        "-af",
        `apad=whole_dur=${dur}`,
        "-t",
        String(dur),
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "160k",
        "-movflags",
        "+faststart",
        clip,
      ]);
      listLines.push(`file '${clip}'`);
    }

    const end = cursor + dur;
    cues.push(...cuesForBeat(cursor, end, beat.speak));
    cursor = end;
  }

  const outDir = path.join(root, "public", "tutoriales");
  await mkdir(outDir, { recursive: true });
  const vtt = path.join(outDir, `${slug}.vtt`);
  await writeFile(vtt, `WEBVTT\n\n${cues.join("\n\n")}\n`, "utf8");

  if (!vttOnly) {
    const listFile = path.join(clips, "list.txt");
    await writeFile(listFile, `${listLines.join("\n")}\n`, "utf8");
    const mp4 = path.join(outDir, `${slug}.mp4`);
    run("ffmpeg", [
      "-y",
      "-f",
      "concat",
      "-safe",
      "0",
      "-i",
      listFile,
      "-c",
      "copy",
      "-movflags",
      "+faststart",
      mp4,
    ]);
    const minutes = Math.max(1, Math.ceil(cursor / 60));
    await writeFile(
      path.join(build, "meta.json"),
      JSON.stringify({ slug, durationSec: cursor, durationMin: minutes }, null, 2),
      "utf8",
    );
    console.log(`assembled ${mp4} (${cursor.toFixed(1)}s → ${minutes} min)`);
  } else {
    console.log(`vtt ${vtt} (${cues.length} cues, ${cursor.toFixed(1)}s)`);
  }
}

const args = process.argv.slice(2);
const vttOnly = args.includes("--vtt-only");
const slug = args.find((a) => !a.startsWith("--"));
if (!slug) {
  console.error("usage: node assemble.mjs <slug> [--vtt-only]");
  process.exit(2);
}
writeVtt(slug, { vttOnly }).catch((e) => {
  console.error(e);
  process.exit(1);
});
