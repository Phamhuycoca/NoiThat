import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { isValidSlug } from '../lib/slug';
import { createSeed } from './seed';

const seed = createSeed();

it('đủ số lượng theo thiết kế', () => {
  expect(seed.categories.map((c) => c.name)).toEqual(['Sofa', 'Bàn ăn', 'Giường', 'Tủ', 'Ghế', 'Trang trí']);
  expect(seed.products.length).toBeGreaterThanOrEqual(30);
  expect(seed.products.filter((p) => p.salePrice !== null).length).toBeGreaterThanOrEqual(5);
  expect(seed.pages.map((p) => p.title)).toEqual(['Trang chủ', 'Giới thiệu', 'Khuyến mãi', 'Bộ sưu tập mới']);
});

it('có đúng một trang chủ đã xuất bản và một trang nháp', () => {
  const homes = seed.pages.filter((p) => p.isHome);
  expect(homes).toHaveLength(1);
  expect(homes[0].published).not.toBeNull();
  expect(seed.pages[3].published).toBeNull();
});

it('slug và id hợp lệ, không trùng', () => {
  for (const list of [seed.categories, seed.products, seed.pages]) {
    expect(new Set(list.map((x) => x.slug)).size).toBe(list.length);
    expect(new Set(list.map((x) => x.id)).size).toBe(list.length);
    for (const x of list) expect(isValidSlug(x.slug)).toBe(true);
  }
});

it('sản phẩm có giá và danh mục hợp lệ', () => {
  const ids = new Set(seed.categories.map((c) => c.id));
  for (const p of seed.products) {
    expect(ids.has(p.categoryId)).toBe(true);
    expect(p.price).toBeGreaterThanOrEqual(200_000);
    expect(p.price).toBeLessThanOrEqual(45_000_000);
    if (p.salePrice !== null) expect(p.salePrice).toBeLessThan(p.price);
  }
});

it('mọi ảnh mẫu đều có file thật', () => {
  const urls = new Set(JSON.stringify(seed).match(/\/samples\/[^"]+/g));
  expect(urls.size).toBeGreaterThan(18);
  for (const url of urls) expect(existsSync(`public${url}`), url).toBe(true);
});
