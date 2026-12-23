import { expect, it } from 'vitest';
import { api, ApiError } from '../../api/client';
import type { Category, Paged, Product } from '../../types';
import { updateDb } from '../db';

const input = {
  name: 'Kệ treo Sao', sku: 'KE-1', categoryId: 'cat-tu', price: 1_000_000, salePrice: null,
  images: [], shortDescription: '', description: '', material: '', dimensions: '', visible: true,
};
const list = (query: object) => api<Paged<Product>>('/products', { query });
const create = (over: object = {}) => api<Product>('/products', { method: 'POST', body: { ...input, ...over } });
const fail = (p: Promise<unknown>) =>
  p.then(() => { throw new Error('đáng lẽ phải lỗi'); }, (e) => e as ApiError);

it('tự sinh slug, trùng thì thêm số', async () => {
  expect((await create()).slug).toBe('ke-treo-sao');
  expect((await create()).slug).toBe('ke-treo-sao-2');
});

it('slug tự nhập bị trùng hoặc sai thì báo đúng ô', async () => {
  await create();
  const dup = await fail(create({ slug: 'ke-treo-sao' }));
  expect(dup).toBeInstanceOf(ApiError);
  expect([dup.status, dup.code, dup.fields?.slug]).toEqual([422, 'VALIDATION', 'Đường dẫn này đã được dùng']);
  expect((await fail(create({ slug: 'Sai Dạng' }))).fields?.slug).toBe('Đường dẫn không hợp lệ');
});

it('sửa sản phẩm mà giữ nguyên slug của chính nó thì được', async () => {
  const p = await create();
  const saved = await api<Product>(`/products/${p.id}`, { method: 'PUT', body: { ...p, price: 2_000_000 } });
  expect([saved.price, saved.slug]).toEqual([2_000_000, 'ke-treo-sao']);
});

it('kiểm tra giá, danh mục và tên', async () => {
  expect((await fail(create({ salePrice: 1_000_000 }))).fields?.salePrice).toBe('Giá khuyến mãi phải nhỏ hơn giá gốc');
  for (const price of [-1, 1.5, null, undefined, 'abc'])
    expect((await fail(create({ price }))).fields).toHaveProperty('price');
  expect((await fail(create({ salePrice: -5 }))).fields).toHaveProperty('salePrice');
  expect((await fail(create({ categoryId: 'la' }))).fields).toHaveProperty('categoryId');
  expect((await fail(create({ name: '  ' }))).fields).toHaveProperty('name');
});

it('bỏ giá khuyến mãi thì sản phẩm trở về giá thường', async () => {
  const [p] = (await list({ onSale: true })).items;
  await api(`/products/${p.id}`, { method: 'PUT', body: { ...p, salePrice: null } });
  expect((await api<Product>(`/products/${p.id}`)).salePrice).toBeNull();
  expect((await list({ onSale: true, pageSize: 100 })).items.map((x) => x.id)).not.toContain(p.id);
});

it('tìm không cần gõ dấu, tìm cả mã SKU', async () => {
  expect((await list({ q: 'goc' })).items.map((p) => p.name)).toContain('Sofa góc chữ L Đà Lạt');
  expect((await list({ q: 'sof-002' })).items).toHaveLength(1);
});

it('lọc theo ids giữ đúng thứ tự và bỏ sản phẩm ẩn', async () => {
  updateDb((db) => void (db.products.find((p) => p.id === 'sp-sofa-1')!.visible = false));
  const r = await list({ ids: ['sp-sofa-3', 'sp-sofa-1', 'sp-sofa-2', 'khong-co'], visible: true });
  expect(r.items.map((p) => p.id)).toEqual(['sp-sofa-3', 'sp-sofa-2']);
});

it('ids rỗng trả về danh sách rỗng', async () => {
  expect((await list({ ids: [] })).total).toBe(0);
});

it('sắp xếp theo giá đang bán', async () => {
  const prices = (await list({ sort: 'priceAsc', pageSize: 100 })).items.map((p) => p.salePrice ?? p.price);
  expect(prices).toEqual([...prices].sort((a, b) => a - b));
});

it('phân trang', async () => {
  const all = await list({ sort: 'name', pageSize: 100 });
  const second = await list({ sort: 'name', page: 2, pageSize: 10 });
  expect([second.total, second.page, second.pageSize]).toEqual([all.total, 2, 10]);
  expect(second.items).toEqual(all.items.slice(10, 20));
});

it('không xóa được danh mục còn hàng', async () => {
  const e = await fail(api('/categories/cat-sofa', { method: 'DELETE' }));
  expect([e.status, e.code, e.message]).toEqual([409, 'CATEGORY_IN_USE', 'Danh mục còn 5 sản phẩm, chưa xóa được']);
  const c = await api<Category>('/categories', { method: 'POST', body: { name: 'Kệ', image: '', order: 9 } });
  await api(`/categories/${c.id}`, { method: 'DELETE' });
  expect((await api<Category[]>('/categories')).map((x) => x.id)).not.toContain(c.id);
});

it('id lạ trả 404', async () => {
  const e = await fail(api('/products/la'));
  expect([e.status, e.code, e.message]).toEqual([404, 'NOT_FOUND', 'Không tìm thấy dữ liệu']);
});
