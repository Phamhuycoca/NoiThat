export const RESERVED_PAGE_SLUGS: readonly string[] = ['admin', 'san-pham', 'danh-muc', 'api'];

/** Bỏ dấu tiếng Việt và đưa về chữ thường, dùng cho cả slug lẫn tìm kiếm. */
export function stripAccents(text: string): string {
  return text
    .replace(/[đĐ]/g, 'd')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

export function slugify(name: string, fallback = 'muc'): string {
  const slug = stripAccents(name)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || fallback;
}

export function uniqueSlug(base: string, taken: Iterable<string>): string {
  const used = new Set(taken);
  if (!used.has(base)) return base;
  let n = 2;
  while (used.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug);
}
