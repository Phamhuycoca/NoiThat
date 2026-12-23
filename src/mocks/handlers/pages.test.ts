import { http, HttpResponse } from 'msw/http';
import { expect, it, vi } from 'vitest';
import { api, ApiError } from '../../api/client';
import { server } from '../../test/server';
import type { PageDetail, PageSummary, PublicPage, PuckData, Site } from '../../types';
import { updateDb } from '../db';

const body = (text: string): PuckData => ({ root: { props: {} }, content: [{ type: 'Button', props: { id: 'b1', label: text } }] });
const create = (title = 'Trang thử', over: object = {}) => api<PageDetail>('/pages', { method: 'POST', body: { title, ...over } });
const patch = (id: string, b: object) => api<PageDetail>(`/pages/${id}`, { method: 'PATCH', body: b });
const act = (id: string, a: string) => api<PageDetail>(`/pages/${id}/${a}`, { method: 'POST' });
const pub = (slug: string) => api<PublicPage>(`/public/pages/${slug}`);
const fail = (p: Promise<unknown>) =>
  p.then(() => { throw new Error('đáng lẽ phải lỗi'); }, (e) => e as ApiError);

it('vòng đời nháp, xuất bản, sửa, gỡ', async () => {
  const p = await create();
  expect([p.status, p.slug]).toEqual(['draft', 'trang-thu']);
  expect((await fail(pub('trang-thu'))).status).toBe(404);

  await patch(p.id, { draft: body('một') });
  expect((await act(p.id, 'publish')).status).toBe('published');

  expect((await patch(p.id, { draft: body('hai') })).status).toBe('changed');
  expect((await pub('trang-thu')).content).toEqual(body('một'));

  await act(p.id, 'publish');
  expect((await pub('trang-thu')).content).toEqual(body('hai'));

  const off = await act(p.id, 'unpublish');
  expect([off.status, off.draft]).toEqual(['draft', body('hai')]);
  expect((await fail(pub('trang-thu'))).status).toBe(404);
});

it('danh sách không kèm nội dung trang', async () => {
  const pages = await api<PageSummary[]>('/pages');
  expect(pages).toHaveLength(4);
  expect(pages[0]).not.toHaveProperty('draft');
  expect(pages[0]).not.toHaveProperty('published');
});

it('đổi slug có hiệu lực ngay', async () => {
  await patch('page-about', { slug: 've-chung-toi' });
  expect((await pub('ve-chung-toi')).id).toBe('page-about');
  expect((await fail(pub('gioi-thieu'))).status).toBe(404);
});

it('slug dành cho hệ thống bị từ chối', async () => {
  for (const slug of ['admin', 'san-pham', 'danh-muc', 'api'])
    expect((await fail(create('X', { slug }))).fields?.slug).toBe('Đường dẫn này dành cho hệ thống');
  expect((await create('Admin')).slug).toBe('admin-2');
});

it('chỉ có đúng một trang chủ', async () => {
  const e = await fail(act('page-new', 'home'));
  expect([e.status, e.code, e.message]).toEqual([409, 'NOT_PUBLISHED', 'Hãy xuất bản trang trước khi đặt làm trang chủ']);
  await act('page-sale', 'home');
  expect((await api<PageSummary[]>('/pages')).filter((p) => p.isHome).map((p) => p.id)).toEqual(['page-sale']);
  expect((await api<PublicPage>('/public/home')).id).toBe('page-sale');
});

it('không xóa hay gỡ trang chủ', async () => {
  expect((await fail(api('/pages/page-home', { method: 'DELETE' }))).message).toBe('Không thể xóa trang chủ');
  expect((await fail(act('page-home', 'unpublish'))).message).toBe('Không thể gỡ xuất bản trang chủ');
});

it('nhân bản thành trang nháp mới', async () => {
  await patch('page-home', { draft: body('gốc') });
  const copy = await act('page-home', 'duplicate');
  expect(copy).toMatchObject({ title: 'Trang chủ (bản sao)', slug: 'trang-chu-ban-sao', isHome: false, published: null, status: 'draft', draft: body('gốc') });
});

it('tính link nội bộ', async () => {
  const href = async (t: string, id: string) => (await api<{ href: string }>(`/public/links/${t}/${id}`)).href;
  expect(await href('product', 'sp-sofa-3')).toBe('/san-pham/sofa-hai-cho-hoi-an');
  expect(await href('category', 'cat-ban-an')).toBe('/danh-muc/ban-an');
  expect(await href('page', 'page-about')).toBe('/gioi-thieu');
  expect(await href('page', 'page-home')).toBe('/');
  updateDb((db) => void (db.products.find((p) => p.id === 'sp-sofa-3')!.visible = false));
  for (const path of ['product/sp-sofa-3', 'page/page-new', 'category/la', 'gi-do/x'])
    expect((await fail(api(`/public/links/${path}`))).status).toBe(404);
});

it('không lưu menu có link nguy hiểm hoặc thiếu tên', async () => {
  const site = await api<Site>('/site');
  const save = (headerMenu: unknown) => api('/site', { method: 'PUT', body: { ...site, headerMenu } });
  expect((await fail(save([{ label: 'X', link: { type: 'url', url: 'javascript:alert(1)' } }]))).status).toBe(422);
  expect((await fail(save([{ label: ' ', link: { type: 'url', url: '/' } }]))).status).toBe(422);
  await save([{ label: 'X', link: { type: 'url', url: '/x' } }]);
  expect((await api<Site>('/site')).headerMenu).toHaveLength(1);
});

it('bộ nhớ đầy thì báo rõ', async () => {
  await api('/pages');
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('', 'QuotaExceededError'); });
  const e = await fail(patch('page-home', { draft: body('x') }));
  expect([e.status, e.code, e.message]).toEqual([507, 'STORAGE_FULL', 'Bộ nhớ trình duyệt đã đầy, chưa lưu được']);
});

it('mất kết nối thì báo rõ', async () => {
  server.use(http.get('*/api/pages', () => HttpResponse.error()));
  const e = await fail(api('/pages'));
  expect([e.status, e.code, e.message]).toEqual([0, 'NETWORK', 'Không kết nối được máy chủ']);
});

it('khôi phục dữ liệu mẫu', async () => {
  await create();
  await api('/dev/reset', { method: 'POST' });
  expect(await api<PageSummary[]>('/pages')).toHaveLength(4);
});
