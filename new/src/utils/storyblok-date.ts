// Storyblok Date/time fields store UTC as `YYYY-MM-DD HH:MM`.

export function toStoryblokDate(isoDate: string | null | undefined) {
  const date = isoDate ? new Date(isoDate) : new Date();
  return date.toISOString().slice(0, 16).replace("T", " ");
}

export function fromStoryblokDate(value: string | null | undefined) {
  if (!value) return null;
  const date = new Date(`${value.replace(" ", "T")}Z`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}
