import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { DB_KEY, readDb, resetDb, StorageFullError, updateDb } from './db';

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

it('nạp dữ liệu mẫu ở lần đầu', () => {
  expect(readDb().categories).toHaveLength(6);
});

it.each(['{hỏng', JSON.stringify({ version: 0, data: {} }), 'null', JSON.stringify({ version: 1 })])(
  'nạp lại khi dữ liệu hỏng hoặc khác phiên bản: %s',
  (raw) => {
    localStorage.setItem(DB_KEY, raw);
    expect(readDb().categories).toHaveLength(6);
  },
);

it('thấy thay đổi do tab khác ghi và không ghi đè', () => {
  readDb();
  const other = JSON.parse(localStorage.getItem(DB_KEY)!);
  other.data.products[0].price = 999;
  localStorage.setItem(DB_KEY, JSON.stringify(other));

  updateDb((db) => {
    db.site.phone = '0900000000';
  });

  expect(readDb().products[0].price).toBe(999);
  expect(readDb().site.phone).toBe('0900000000');
});

it('bộ nhớ đầy: báo StorageFullError và giữ dữ liệu cũ', () => {
  readDb();
  const before = localStorage.getItem(DB_KEY);
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('', 'QuotaExceededError');
  });
  expect(() => updateDb((db) => void (db.site.phone = '1'))).toThrow(StorageFullError);
  expect(localStorage.getItem(DB_KEY)).toBe(before);
});

it('hàm sửa ném lỗi thì không ghi gì', () => {
  readDb();
  const before = localStorage.getItem(DB_KEY);
  expect(() =>
    updateDb((db) => {
      db.site.phone = '1';
      throw new Error('hỏng');
    }),
  ).toThrow('hỏng');
  expect(localStorage.getItem(DB_KEY)).toBe(before);
});

it('khôi phục dữ liệu mẫu', () => {
  updateDb((db) => void (db.products = []));
  resetDb();
  expect(readDb().products.length).toBeGreaterThan(0);
});
