export const DUMMY_COURSE_IMAGE = "https://picsum.photos/seed/edtech-course/800/480";
export const DUMMY_AVATAR_IMAGE = "https://picsum.photos/seed/edtech-avatar/400/400";

export const isUsableImageUrl = (value: unknown): value is string => {
  if (typeof value !== "string") {
    return false;
  }
  const t = value.trim();
  if (!t) {
    return false;
  }
  const lower = t.toLowerCase();
  return lower !== "null" && lower !== "undefined";
};

export const resolveImageUrl = (value: unknown, fallback: string): string => (isUsableImageUrl(value) ? value.trim() : fallback);

const LEGACY_DUMMYJSON_NUMERIC_THUMB =
  /^https:\/\/cdn\.dummyjson\.com\/product-images\/(\d+)\/thumbnail\.[^/]+$/i;

export const resolveCourseThumbnailUrl = (value: unknown, fallback: string): string => {
  const url = resolveImageUrl(value, fallback);
  const match = url.match(LEGACY_DUMMYJSON_NUMERIC_THUMB);
  if (match) {
    return `https://picsum.photos/seed/edtech-course-${match[1]}/800/480`;
  }
  return url;
};
