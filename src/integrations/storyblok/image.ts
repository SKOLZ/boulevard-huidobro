const ASSET_DIMENSIONS = /\/f\/\d+\/(\d+)x(\d+)\//;

export function getAssetDimensions(src: string) {
  const match = src.match(ASSET_DIMENSIONS);
  return match ? { width: Number(match[1]), height: Number(match[2]) } : null;
}

export function getShareImageUrl(src: string) {
  return `${src}/m/1200x630/smart`;
}

export function getImageUrl(src: string, width: number, height = 0) {
  const crop = height > 0 ? "/smart" : "";
  return `${src}/m/${width}x${height}${crop}/filters:quality(75):format(webp)`;
}
