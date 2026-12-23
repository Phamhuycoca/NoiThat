import { expect, it } from 'vitest';
import { formatVnd, parseVnd } from './money';

it('hiển thị tiền VND', () => {
  expect(formatVnd(12500000).replace(/\s/g, ' ')).toBe('12.500.000 ₫');
});
it('đọc số tiền người dùng gõ hoặc dán', () => {
  expect(parseVnd('12.500.000 ₫')).toBe(12500000);
  expect(parseVnd('')).toBeNull();
  expect(parseVnd(undefined)).toBeNull();
});
