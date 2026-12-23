/** Số nguyên trong khoảng cho phép; ô bị xóa trống hoặc không phải số thì dùng giá trị mặc định. */
export function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (typeof n !== 'number' || !Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.trunc(n)));
}

export type Columns = 2 | 3 | 4;
export const clampColumns = (value: unknown, fallback: Columns): Columns => clampInt(value, 2, 4, fallback) as Columns;

export const columnOptions = [2, 3, 4].map((n) => ({ label: `${n} cột`, value: n }));
