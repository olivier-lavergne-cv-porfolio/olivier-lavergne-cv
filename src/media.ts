export type MediaItem =
  | { kind: "youtube"; id: string; url: string }
  | { kind: "instagram"; id: string; url: string };

export type YoutubeItem = Extract<MediaItem, { kind: "youtube" }>;

export const mainVideo: YoutubeItem = {
  kind: "youtube",
  id: "Fp3g5hr6RAU",
  url: "https://youtu.be/Fp3g5hr6RAU",
};

export const shortVideos: MediaItem[] = [
  { kind: "youtube", id: "uLMkjJjTc9s", url: "https://www.youtube.com/shorts/uLMkjJjTc9s" },
  { kind: "youtube", id: "0kBfVG1fZxs", url: "https://www.youtube.com/shorts/0kBfVG1fZxs" },
];

export const instagramItems: MediaItem[] = [
  { kind: "instagram", id: "De3pjEeR_kZ", url: "https://www.instagram.com/reel/De3pjEeR_kZ/" },
  { kind: "instagram", id: "De3pThNR1Zw", url: "https://www.instagram.com/reel/De3pThNR1Zw/" },
  { kind: "instagram", id: "De3pHE1Rk7x", url: "https://www.instagram.com/reel/De3pHE1Rk7x/" },
];

/** Reels ajoutés après les shorts YouTube, en fin de galerie. */
export const moreInstagramItems: MediaItem[] = [
  { kind: "instagram", id: "DfUYMZvNSv0", url: "https://www.instagram.com/reel/DfUYMZvNSv0/" },
  { kind: "instagram", id: "DfSwfkut6nN", url: "https://www.instagram.com/reel/DfSwfkut6nN/" },
  { kind: "instagram", id: "DfNc09IgsET", url: "https://www.instagram.com/reel/DfNc09IgsET/" },
  { kind: "instagram", id: "DffmgajtJM0", url: "https://www.instagram.com/reel/DffmgajtJM0/" },
];

export function itemKey(item: MediaItem) {
  return item.id;
}

/**
 * Affiches de la galerie : WebP verticaux de 720px de large (cwebp -q 78 -m 6
 * -sharp_yuv -resize 720 0). Le showreel garde la vignette 16:9 de YouTube.
 */
export function thumbUrl(item: MediaItem, base: string) {
  if (item.id === mainVideo.id) return `https://i.ytimg.com/vi/${item.id}/maxresdefault.jpg`;
  return `${base}reels/reel-${item.id}.webp`;
}

export function platformLabel(item: MediaItem) {
  if (item.kind === "youtube") return "YouTube";
  return "Instagram";
}
