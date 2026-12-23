import { expect, it } from 'vitest';
import { isSafeUrl } from './link';

it.each(['https://a.vn', 'http://a.vn', 'tel:0900', 'mailto:a@b.vn', '/sofa', '/'])('nhận %s', (u) => {
  expect(isSafeUrl(u)).toBe(true);
});
it.each([
  'javascript:alert(1)', ' JavaScript:alert(1)', 'java\nscript:alert(1)', '//evil.vn',
  '/\\evil.vn', 'data:text/html,x', 'sofa', '',
])('từ chối %j', (u) => {
  expect(isSafeUrl(u)).toBe(false);
});
