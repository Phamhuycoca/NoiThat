import { walkTree } from '@puckeditor/core';
import { expect, it } from 'vitest';
import { createSeed } from '../mocks/seed';
import { puckConfig } from './config';

const KEYS = ['Banner', 'ProductGrid', 'FeaturedProduct', 'CategoryGrid', 'ImageText', 'RichText', 'Gallery', 'Button', 'Columns', 'Spacer'];

it('đủ mười khối, có nhãn và giá trị mặc định, đều nằm trong một nhóm', () => {
  expect(Object.keys(puckConfig.components).sort()).toEqual([...KEYS].sort());
  for (const c of Object.values(puckConfig.components)) {
    expect(c.label).toBeTruthy();
    expect(c.defaultProps).toBeTruthy();
  }
  const grouped = Object.values(puckConfig.categories!).flatMap((g) => g.components ?? []);
  expect([...grouped].sort()).toEqual([...KEYS].sort());
});

it('ô chọn danh mục và sản phẩm chỉ hiện đúng lúc', async () => {
  const { resolveFields, fields } = puckConfig.components.ProductGrid;
  const keys = async (source: string) => Object.keys(await resolveFields!({ props: { source } } as never, { fields } as never));
  expect(await keys('category')).toContain('categoryId');
  expect(await keys('category')).not.toContain('productIds');
  expect(await keys('manual')).toContain('productIds');
  expect(await keys('manual')).not.toContain('categoryId');
  expect(await keys('manual')).not.toContain('limit');
  for (const s of ['newest', 'sale']) {
    expect(await keys(s)).not.toContain('categoryId');
    expect(await keys(s)).not.toContain('productIds');
  }
});

it('trang mẫu dùng đủ mười khối, id không trùng, không lưu giá hay tên sản phẩm', () => {
  const { pages, products } = createSeed();
  const used = new Set<string>();
  for (const page of pages) {
    const ids: string[] = [];
    walkTree(page.draft, puckConfig, (content) => {
      for (const item of content) {
        used.add(item.type);
        ids.push(item.props.id);
      }
      return content;
    });
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
    const raw = JSON.stringify(page.draft);
    for (const p of products) expect(raw).not.toContain(p.name);
  }
  expect([...used].sort()).toEqual([...KEYS].sort());
});
