import { expect, it } from 'vitest';
import { isValidSlug, slugify, uniqueSlug } from './slug';

it('bỏ dấu tiếng Việt, kể cả chữ Đ', () => {
  expect(slugify('Sofa Góc Đà Nẵng')).toBe('sofa-goc-da-nang');
  expect(slugify('  Bàn -- ăn 1m6! ')).toBe('ban-an-1m6');
});
it('dùng tên thay thế khi không còn ký tự nào', () => {
  expect(slugify('!!!')).toBe('muc');
  expect(slugify('!!!', 'trang')).toBe('trang');
});
it('thêm số khi trùng', () => {
  expect(uniqueSlug('sofa', ['sofa', 'sofa-2'])).toBe('sofa-3');
  expect(uniqueSlug('sofa', [])).toBe('sofa');
});
it('nhận diện slug hợp lệ', () => {
  expect(isValidSlug('sofa-goc')).toBe(true);
  for (const s of ['', '-a', 'a--b', 'Sofa', 'a/b']) expect(isValidSlug(s)).toBe(false);
});
