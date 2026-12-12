export const toTsQuery = (q: string) =>
  q
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => `${word}:*`)
    .join(" & ");

// Prisma's PostgreSQL contains filter uses LIKE, where these are special.
export const escapeLikeSearch = (value: string) =>
  value.replace(/[\\%_]/g, "\\$&");
