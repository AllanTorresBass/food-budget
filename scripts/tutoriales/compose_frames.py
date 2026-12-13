#!/usr/bin/env python3
"""Compose 1920x1080 tutorial frames with Food Budget branding."""

from __future__ import annotations

import json
import math
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

W, H = 1920, 1080
GREEN = (13, 106, 73)
BG = (244, 247, 244)
WHITE = (255, 255, 255)
BLACK = (17, 27, 21)
BAR_Y = 940
FONT_REG = "/System/Library/Fonts/Supplemental/Arial.ttf"
FONT_BOLD = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"


def font(path: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(path, size)


def fit_text(draw: ImageDraw.ImageDraw, text: str, max_w: int, start: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    path = FONT_BOLD if bold else FONT_REG
    size = start
    while size >= 18:
        f = font(path, size)
        bbox = draw.textbbox((0, 0), text, font=f)
        if bbox[2] - bbox[0] <= max_w:
            return f
        size -= 2
    return font(path, 18)


def audio_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    ).strip()
    return float(out)


def frame_duration(mp3: Path) -> float:
    return max(4.4, audio_duration(mp3) + 0.75)


def paint_top_bar(draw: ImageDraw.ImageDraw) -> None:
    draw.rectangle([0, 0, W, 10], fill=GREEN)


def paint_step_bar(draw: ImageDraw.ImageDraw, step_no: int, caption: str) -> None:
    draw.rectangle([0, BAR_Y, W, H], fill=BLACK)
    # green number chip
    chip = [40, BAR_Y + 28, 120, H - 28]
    draw.rounded_rectangle(chip, radius=16, fill=GREEN)
    nf = font(FONT_BOLD, 36)
    label = str(step_no)
    nb = draw.textbbox((0, 0), label, font=nf)
    nx = chip[0] + (chip[2] - chip[0] - (nb[2] - nb[0])) / 2
    ny = chip[1] + (chip[3] - chip[1] - (nb[3] - nb[1])) / 2 - 2
    draw.text((nx, ny), label, fill=WHITE, font=nf)
    cf = fit_text(draw, caption, W - 180, 34, bold=True)
    draw.text((148, BAR_Y + 48), caption, fill=WHITE, font=cf)


def title_or_end(title: str, caption: str, subtitle: str | None = None) -> Image.Image:
    img = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(img)
    paint_top_bar(draw)
    brand = font(FONT_BOLD, 42)
    draw.text((W / 2, 220), "Food Budget", fill=GREEN, font=brand, anchor="mm")
    tag = font(FONT_REG, 22)
    draw.text((W / 2, 270), "Costear primero. Cobrar después.", fill=BLACK, font=tag, anchor="mm")
    hf = fit_text(draw, title, W - 160, 64, bold=True)
    draw.text((W / 2, 420), title, fill=BLACK, font=hf, anchor="mm")
    cf = fit_text(draw, caption, W - 200, 32, bold=False)
    draw.text((W / 2, 520), caption, fill=BLACK, font=cf, anchor="mm")
    if subtitle:
        sf = fit_text(draw, subtitle, W - 240, 24)
        draw.text((W / 2, 600), subtitle, fill=(85, 101, 91), font=sf, anchor="mm")
    return img


def step_frame(still_path: Path | None, step_no: int, caption: str) -> Image.Image:
    img = Image.new("RGB", (W, H), WHITE)
    draw = ImageDraw.Draw(img)
    paint_top_bar(draw)

    if still_path and still_path.exists():
        shot = Image.open(still_path).convert("RGB")
        max_w, max_h = 1080, 860
        ratio = min(max_w / shot.width, max_h / shot.height)
        nw, nh = max(1, int(shot.width * ratio)), max(1, int(shot.height * ratio))
        shot = shot.resize((nw, nh), Image.Resampling.LANCZOS)
        x = (W - nw) // 2
        y = 40
        img.paste(shot, (x, y))
        border = ImageDraw.Draw(img)
        border.rectangle([x - 2, y - 2, x + nw + 1, y + nh + 1], outline=(219, 227, 220), width=2)
    else:
        # branded placeholder if still missing
        ph = Image.new("RGB", (1080, 700), (220, 240, 230))
        pd = ImageDraw.Draw(ph)
        pd.text((540, 350), "Food Budget", fill=GREEN, font=font(FONT_BOLD, 48), anchor="mm")
        img.paste(ph, ((W - 1080) // 2, 80))

    paint_step_bar(draw, step_no, caption)
    return img


def main() -> int:
    if len(sys.argv) < 2:
        print("usage: compose_frames.py <slug>", file=sys.stderr)
        return 2
    slug = sys.argv[1]
    root = Path(__file__).resolve().parents[2]
    narr = Path(__file__).resolve().parent / "narration" / f"{slug}.json"
    build = root / ".tutoriales-build" / slug
    stills_dir = build / "stills"
    audio_dir = build / "audio"
    frames_dir = build / "frames"
    frames_dir.mkdir(parents=True, exist_ok=True)
    meta_path = frames_dir / "durations.json"

    data = json.loads(narr.read_text(encoding="utf-8"))
    durations: dict[str, float] = {}
    step_no = 0

    for beat in data["beats"]:
        bid = beat["id"]
        mp3 = audio_dir / f"{bid}.mp3"
        if not mp3.exists():
            raise SystemExit(f"missing audio {mp3}")
        dur = frame_duration(mp3)
        durations[bid] = dur
        kind = beat.get("kind", "step")
        caption = beat["caption"]
        if kind == "title":
            frame = title_or_end(data["title"], caption)
        elif kind == "end":
            frame = title_or_end(data["title"], caption, "Costear primero. Cobrar después.")
        else:
            step_no += 1
            still_key = beat.get("still")
            still_path = None
            if still_key:
                shared = root / ".tutoriales-build" / "stills-shared" / f"{still_key}.png"
                local = stills_dir / f"{still_key}.png"
                still_path = local if local.exists() else shared
            frame = step_frame(still_path, step_no, caption)
        out = frames_dir / f"{bid}.png"
        frame.save(out, "PNG")
        print(f"wrote {out.name} ({dur:.2f}s)")

    meta_path.write_text(json.dumps(durations, indent=2), encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
