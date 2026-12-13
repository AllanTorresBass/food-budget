export type VideoEmbed =
  | { kind: "youtube"; src: string; id: string }
  | { kind: "vimeo"; src: string; id: string }
  | { kind: "file"; src: string; captionsSrc?: string };

function youtubeId(url: URL): string | undefined {
  if (url.hostname === "youtu.be") {
    const id = url.pathname.split("/").filter(Boolean)[0];
    return id || undefined;
  }
  if (url.hostname.endsWith("youtube.com") || url.hostname.endsWith("youtube-nocookie.com")) {
    if (url.pathname.startsWith("/embed/")) {
      const id = url.pathname.split("/")[2];
      return id || undefined;
    }
    const v = url.searchParams.get("v");
    return v || undefined;
  }
  return undefined;
}

function vimeoId(url: URL): string | undefined {
  if (!url.hostname.endsWith("vimeo.com")) return undefined;
  const parts = url.pathname.split("/").filter(Boolean);
  const last = parts[parts.length - 1];
  return last && /^\d+$/.test(last) ? last : undefined;
}

function captionsBeside(src: string): string | undefined {
  if (!/\.(mp4|webm|ogg)$/i.test(src)) return undefined;
  return src.replace(/\.(mp4|webm|ogg)$/i, ".vtt");
}

function asFileEmbed(src: string): VideoEmbed {
  return { kind: "file", src, captionsSrc: captionsBeside(src) };
}

/** Accepts absolute YouTube/Vimeo/file URLs or app-relative paths like `/tutoriales/recetas.mp4`. */
export function parseVideoEmbed(urlString: string): VideoEmbed | undefined {
  const trimmed = urlString.trim();
  if (!trimmed) return undefined;

  if (trimmed.startsWith("/") && /\.(mp4|webm|ogg)$/i.test(trimmed)) {
    return asFileEmbed(trimmed);
  }

  try {
    const url = new URL(trimmed);
    const yt = youtubeId(url);
    if (yt) {
      return {
        kind: "youtube",
        id: yt,
        src: `https://www.youtube-nocookie.com/embed/${yt}?rel=0&modestbranding=1`,
      };
    }
    const vim = vimeoId(url);
    if (vim) {
      return {
        kind: "vimeo",
        id: vim,
        src: `https://player.vimeo.com/video/${vim}`,
      };
    }
    if (url.pathname.match(/\.(mp4|webm|ogg)$/i)) {
      return asFileEmbed(trimmed);
    }
    return undefined;
  } catch {
    return undefined;
  }
}
