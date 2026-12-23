import { http } from 'msw/http';
import { stripAccents } from '../../lib/slug';
import type { Category, Paged, Product } from '../../types';
import { type Db, readDb, updateDb } from '../db';
import { assertValid, find, HttpError, reply, resolveSlug, text } from './respond';

const isMoney = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) >= 0;
const sellingPrice = (p: Product) => p.salePrice ?? p.price;

const SORTS: Record<string, (a: Product, b: Product) => number> = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  priceAsc: (a, b) => sellingPrice(a) - sellingPrice(b),
  priceDesc: (a, b) => sellingPrice(b) - sellingPrice(a),
  name: (a, b) => a.name.localeCompare(b.name, 'vi'),
};

function queryProducts(all: Product[], q: URLSearchParams): Paged<Product> {
  const ids = q.get('ids')?.split(',');
  const search = stripAccents(q.get('q')?.trim() ?? '');
  let items = ids ? ids.flatMap((id) => all.find((p) => p.id === id) ?? []) : [...all];
  if (q.has('categoryId')) items = items.filter((p) => p.categoryId === q.get('categoryId'));
  if (q.has('slug')) items = items.filter((p) => p.slug === q.get('slug'));
  if (q.has('visible')) items = items.filter((p) => String(p.visible) === q.get('visible'));
  if (q.has('onSale')) items = items.filter((p) => String(p.salePrice !== null) === q.get('onSale'));
  if (search) items = items.filter((p) => stripAccents(`${p.name} ${p.sku}`).includes(search));
  // Danh sách tự chọn giữ thứ tự người dùng đã xếp.
  const sort = SORTS[q.get('sort') ?? (ids ? '' : 'newest')];
  if (sort) items.sort(sort);

  const page = Math.max(1, Number(q.get('page')) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(q.get('pageSize')) || 20));
  return { items: items.slice((page - 1) * pageSize, page * pageSize), total: items.length, page, pageSize };
}

function parseProduct(db: Db, body: Partial<Product>, id?: string) {
  const name = text(body.name);
  const salePrice = body.salePrice ?? null;
  const { slug, error } = resolveSlug(body.slug, name, db.products.filter((p) => p.id !== id), 'san-pham');
  assertValid({
    name: !name && 'Vui lòng nhập tên sản phẩm',
    slug: error,
    categoryId: !db.categories.some((c) => c.id === body.categoryId) && 'Vui lòng chọn danh mục',
    price: !isMoney(body.price) && 'Giá không hợp lệ',
    salePrice:
      salePrice !== null &&
      (!isMoney(salePrice)
        ? 'Giá khuyến mãi không hợp lệ'
        : isMoney(body.price) && salePrice >= body.price && 'Giá khuyến mãi phải nhỏ hơn giá gốc'),
  });
  return {
    name,
    slug,
    salePrice,
    sku: text(body.sku),
    categoryId: body.categoryId!,
    price: body.price!,
    images: (body.images ?? []).filter(Boolean),
    shortDescription: text(body.shortDescription),
    description: text(body.description),
    material: text(body.material),
    dimensions: text(body.dimensions),
    visible: body.visible ?? true,
  };
}

function parseCategory(db: Db, body: Partial<Category>, id?: string) {
  const name = text(body.name);
  const { slug, error } = resolveSlug(body.slug, name, db.categories.filter((c) => c.id !== id), 'danh-muc');
  assertValid({ name: !name && 'Vui lòng nhập tên danh mục', slug: error });
  return { name, slug, image: text(body.image), order: Number(body.order) || 0 };
}

export const catalogHandlers = [
  http.get('*/api/products', reply(({ request }) => queryProducts(readDb().products, new URL(request.url).searchParams))),
  http.get('*/api/products/:id', reply(({ params }) => find(readDb().products, params.id))),
  http.post('*/api/products', reply(async ({ request }) => {
    const body = await request.json();
    return updateDb((db) => {
      const now = new Date().toISOString();
      const product: Product = { id: crypto.randomUUID(), ...parseProduct(db, body), createdAt: now, updatedAt: now };
      db.products.push(product);
      return product;
    });
  })),
  http.put('*/api/products/:id', reply(async ({ request, params }) => {
    const body = await request.json();
    return updateDb((db) => {
      const product = find(db.products, params.id);
      return Object.assign(product, parseProduct(db, body, product.id), { updatedAt: new Date().toISOString() });
    });
  })),
  http.delete('*/api/products/:id', reply(({ params }) =>
    updateDb((db) => {
      const { id } = find(db.products, params.id);
      db.products = db.products.filter((p) => p.id !== id);
    }),
  )),

  http.get('*/api/categories', reply(({ request }) => {
    const slug = new URL(request.url).searchParams.get('slug');
    return readDb()
      .categories.filter((c) => slug === null || c.slug === slug)
      .sort((a, b) => a.order - b.order);
  })),
  http.get('*/api/categories/:id', reply(({ params }) => find(readDb().categories, params.id))),
  http.post('*/api/categories', reply(async ({ request }) => {
    const body = await request.json();
    return updateDb((db) => {
      const category: Category = { id: crypto.randomUUID(), ...parseCategory(db, body) };
      db.categories.push(category);
      return category;
    });
  })),
  http.put('*/api/categories/:id', reply(async ({ request, params }) => {
    const body = await request.json();
    return updateDb((db) => {
      const category = find(db.categories, params.id);
      return Object.assign(category, parseCategory(db, body, category.id));
    });
  })),
  http.delete('*/api/categories/:id', reply(({ params }) =>
    updateDb((db) => {
      const { id } = find(db.categories, params.id);
      const count = db.products.filter((p) => p.categoryId === id).length;
      if (count) throw new HttpError(409, 'CATEGORY_IN_USE', `Danh mục còn ${count} sản phẩm, chưa xóa được`);
      db.categories = db.categories.filter((c) => c.id !== id);
    }),
  )),
];
