// Larger than the embed's default (480px). Not every video has them.
const LARGE_SIZES = ["maxresdefault", "sddefault"];
const TIMEOUT_MS = 5000;

// Checked on the server: for a missing size YouTube answers 404 with a grey
// placeholder image, which the browser would show as if it were the thumbnail.
export async function findYoutubeThumbnail(
  youtubeId: string,
): Promise<string | undefined> {
  for (const size of LARGE_SIZES) {
    const url = `https://i.ytimg.com/vi_webp/${youtubeId}/${size}.webp`;
    try {
      const response = await fetch(url, {
        method: "HEAD",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (response.ok) return url;
    } catch {
      return undefined;
    }
  }
  return undefined;
}
