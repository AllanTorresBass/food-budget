#!/usr/bin/env node
/**
 * Generate Spanish narration MP3s for one lesson.
 * Order: Edge neural (friendly) → msedge-tts → macOS say (last resort).
 */
import { mkdir, readFile, writeFile, access } from "node:fs/promises";
import { constants } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
/** Warm Venezuelan neural voice (Friendly/Positive in Edge catalog). */
const VOICE_EDGE = process.env.TUTORIAL_TTS_VOICE || "es-VE-PaolaNeural";
const VOICE_MAC = process.env.TUTORIAL_MAC_VOICE || "Paulina";
/** Slightly slower + a touch higher pitch = less flat/robotic. */
const RATE = process.env.TUTORIAL_TTS_RATE || "-5%";
const PITCH = process.env.TUTORIAL_TTS_PITCH || "+3Hz";
const EDGE_BIN = path.join(__dirname, ".tts-venv/bin/edge-tts");

async function sleep(ms) {
  await new Promise((r) => setTimeout(r, ms));
}

async function fileExists(p) {
  try {
    await access(p, constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

function sayToMp3(text, mp3Path) {
  const aiff = `${mp3Path}.aiff`;
  const say = spawnSync("say", ["-v", VOICE_MAC, "-r", "165", "-o", aiff, text], {
    encoding: "utf8",
  });
  if (say.status !== 0) {
    throw new Error(`say failed: ${say.stderr || say.stdout}`);
  }
  const ff = spawnSync(
    "ffmpeg",
    ["-y", "-i", aiff, "-ar", "24000", "-ac", "1", "-b:a", "96k", mp3Path],
    { encoding: "utf8" },
  );
  spawnSync("rm", ["-f", aiff]);
  if (ff.status !== 0) {
    throw new Error(`ffmpeg aiff→mp3 failed: ${ff.stderr}`);
  }
}

function edgeCliToMp3(text, mp3Path) {
  // Pass rate/pitch as --flag=value so argparse does not treat "-5%" as another option.
  const res = spawnSync(
    EDGE_BIN,
    [
      `--voice=${VOICE_EDGE}`,
      `--rate=${RATE}`,
      `--pitch=${PITCH}`,
      `--text=${text}`,
      `--write-media=${mp3Path}`,
    ],
    { encoding: "utf8" },
  );
  if (res.status !== 0) {
    throw new Error(`edge-tts failed: ${res.stderr || res.stdout || "unknown"}`);
  }
}

async function tryEdgeCli(beats, audioDir) {
  if (!(await fileExists(EDGE_BIN))) {
    throw new Error("edge-tts venv missing — run: uv venv && uv pip install edge-tts");
  }
  for (const beat of beats) {
    const mp3 = path.join(audioDir, `${beat.id}.mp3`);
    process.stdout.write(`tts-edge ${beat.id}… `);
    let attempts = 0;
    for (;;) {
      try {
        edgeCliToMp3(beat.speak, mp3);
        break;
      } catch (err) {
        attempts += 1;
        if (attempts >= 4) throw err;
        const wait = 1200 * attempts;
        console.warn(`retry ${attempts} (${wait}ms)`);
        await sleep(wait);
      }
    }
    console.log("ok");
    await sleep(200);
  }
}

async function tryMsEdgePackage(beats, audioDir) {
  const require = createRequire(path.join(__dirname, "tts-vendor/package.json"));
  const { MsEdgeTTS, OUTPUT_FORMAT } = require("msedge-tts");
  const tts = new MsEdgeTTS();
  await tts.setMetadata(VOICE_EDGE, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
  try {
    for (const beat of beats) {
      const outBase = path.join(audioDir, beat.id);
      process.stdout.write(`tts-msedge ${beat.id}… `);
      await tts.toFile(outBase, beat.speak, { rate: RATE });
      console.log("ok");
      await sleep(350);
    }
  } finally {
    tts.close();
  }
}

async function speakMac(beats, audioDir) {
  for (const beat of beats) {
    const mp3 = path.join(audioDir, `${beat.id}.mp3`);
    process.stdout.write(`tts-mac ${beat.id}… `);
    sayToMp3(beat.speak, mp3);
    console.log("ok");
  }
}

async function speakAll(slug) {
  const narrPath = path.join(__dirname, "narration", `${slug}.json`);
  const data = JSON.parse(await readFile(narrPath, "utf8"));
  const root = path.resolve(__dirname, "../..");
  const audioDir = path.join(root, ".tutoriales-build", slug, "audio");
  await mkdir(audioDir, { recursive: true });

  const force = process.env.TUTORIAL_TTS; // edge | mac | msedge
  const engines = [];
  if (force === "mac") engines.push("mac");
  else if (force === "msedge") engines.push("msedge", "edge", "mac");
  else if (force === "edge" || !force) engines.push("edge", "msedge", "mac");
  else engines.push(force, "edge", "mac");

  let used = null;
  let lastErr = null;
  for (const engine of engines) {
    try {
      if (engine === "edge") await tryEdgeCli(data.beats, audioDir);
      else if (engine === "msedge") await tryMsEdgePackage(data.beats, audioDir);
      else if (engine === "mac") await speakMac(data.beats, audioDir);
      else continue;
      used = engine;
      break;
    } catch (err) {
      lastErr = err;
      console.warn(`${engine} unavailable:`, err instanceof Error ? err.message : err);
    }
  }
  if (!used) {
    throw lastErr ?? new Error("no TTS engine worked");
  }

  await writeFile(
    path.join(audioDir, "engine.json"),
    JSON.stringify({
      engine: used,
      voice: used === "mac" ? VOICE_MAC : VOICE_EDGE,
      rate: RATE,
      pitch: used === "edge" ? PITCH : undefined,
    }),
    "utf8",
  );
  await writeFile(
    path.join(audioDir, "manifest.json"),
    JSON.stringify(
      data.beats.map((b) => ({ id: b.id, speak: b.speak })),
      null,
      2,
    ),
    "utf8",
  );
}

const slug = process.argv[2];
if (!slug) {
  console.error("usage: node tts.mjs <slug>");
  process.exit(2);
}

speakAll(slug).catch((err) => {
  console.error(err);
  process.exit(1);
});
