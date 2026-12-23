import { Render } from '@puckeditor/core';
import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw/http';
import { expect, it } from 'vitest';
import { readDb, updateDb } from '../mocks/db';
import { type RenderMode, RenderModeProvider } from '../site/RenderMode';
import { renderApp, renderUi } from '../test/renderApp';
import { server } from '../test/server';
import { puckConfig } from './config';

type Block = { type: string; props: Record<string, unknown> };
const block = (type: string, props: object = {}, id = type): Block => ({
  type,
  props: { ...puckConfig.components[type].defaultProps, ...props, id },
});
const show = (content: Block[], mode: RenderMode = 'live') =>
  renderUi(
    <RenderModeProvider value={mode}>
      <Render config={puckConfig} data={{ root: { props: {} }, content } as never} />
    </RenderModeProvider>,
  );
const names = async () => {
  const cards = await screen.findAllByRole('article');
  return cards.map((c) => within(c).getByRole('heading').textContent);
};
/** Ghi lại các lần gọi API sản phẩm mà vẫn để API giả trả lời. */
function spyProducts() {
  const calls: URLSearchParams[] = [];
  server.use(http.get('*/api/products', ({ request }) => void calls.push(new URL(request.url).searchParams)));
  return calls;
}

it('lưới tự chọn giữ thứ tự và bỏ sản phẩm ẩn', async () => {
  updateDb((db) => void (db.products.find((p) => p.id === 'sp-sofa-1')!.visible = false));
  show([block('ProductGrid', { source: 'manual', productIds: ['sp-ghe-5', 'sp-sofa-1', 'sp-sofa-4'] })]);
  expect(await names()).toEqual(['Ghế đôn Trống', 'Sofa da Tràng An']);
});

it('lưới giảm giá chỉ có hàng giảm giá', async () => {
  show([block('ProductGrid', { source: 'sale', limit: 24 })]);
  const cards = await screen.findAllByRole('article');
  expect(cards).toHaveLength(readDb().products.filter((p) => p.salePrice !== null).length);
  for (const card of cards) expect(card.querySelector('del')).not.toBeNull();
});

it('lưới theo danh mục đúng số lượng', async () => {
  show([block('ProductGrid', { source: 'category', categoryId: 'cat-tu', limit: 3 })]);
  const list = await names();
  expect(list).toHaveLength(3);
  for (const name of list) expect(name).toMatch(/^Tủ/);
});

it('chưa chọn sản phẩm hoặc danh mục thì báo trống, không gọi API', async () => {
  const calls = spyProducts();
  show([block('ProductGrid', { source: 'manual', productIds: [] }), block('ProductGrid', { source: 'category', categoryId: '' }, 'g2')]);
  expect(await screen.findAllByText('Chưa có sản phẩm')).toHaveLength(2);
  expect(calls).toHaveLength(0);
});

it.each([[999, '24'], [undefined, '8'], ['', '8'], [0, '1']])('số lượng %j thì lấy %s sản phẩm', async (limit, expected) => {
  const calls = spyProducts();
  show([block('ProductGrid', { source: 'newest', limit })]);
  await screen.findAllByRole('article');
  expect(calls[0].get('pageSize')).toBe(expected);
});

it('một khối lỗi không làm hỏng khối khác', async () => {
  server.use(http.get('*/api/products', () => HttpResponse.json({ message: 'Hỏng' }, { status: 500 })));
  show([block('Banner', { title: 'Chào mùa đông' }), block('ProductGrid')]);
  expect(await screen.findByRole('button', { name: 'Thử lại' })).toBeInTheDocument();
  expect(screen.getByText('Chào mùa đông')).toBeInTheDocument();
});

it('đổi giá sản phẩm thì trang cũ hiện giá mới', async () => {
  const content = [block('ProductGrid', { source: 'manual', productIds: ['sp-ghe-5'] })];
  const first = show(content);
  expect((await screen.findByRole('article')).textContent).toContain('1.200.000');
  first.unmount();
  updateDb((db) => void (db.products.find((p) => p.id === 'sp-ghe-5')!.price = 1_500_000));
  show(content);
  expect((await screen.findByRole('article')).textContent).toContain('1.500.000');
});

it('sản phẩm nổi bật đã xóa: website không hiện gì, trình dựng báo', async () => {
  const live = show([block('FeaturedProduct', { productId: 'da-xoa' })]);
  await waitFor(() => expect(live.container.textContent).toBe(''));
  live.unmount();
  show([block('FeaturedProduct', { productId: 'da-xoa' })], 'edit');
  expect(await screen.findByText('Sản phẩm không còn')).toBeInTheDocument();
});

it('sản phẩm nổi bật dẫn tới trang chi tiết', async () => {
  show([block('FeaturedProduct', { productId: 'sp-ghe-5' })]);
  expect(await screen.findByRole('heading', { name: 'Ghế đôn Trống' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Xem chi tiết' })).toHaveAttribute('href', '/san-pham/ghe-don-trong');
});

it('lưới danh mục: để trống là tất cả, chọn thì theo thứ tự chọn', async () => {
  const all = show([block('CategoryGrid')]);
  expect(await screen.findAllByRole('link')).toHaveLength(6);
  all.unmount();
  show([block('CategoryGrid', { categoryIds: ['cat-tu', 'da-xoa', 'cat-sofa'] })]);
  expect((await screen.findAllByRole('link')).map((a) => a.textContent)).toEqual(['Tủ', 'Sofa']);
});

it('khối cột chỉ hiện đúng số cột', async () => {
  const col = (label: string) => [block('Button', { label }, label)];
  show([block('Columns', { count: 2, col1: col('Một'), col2: col('Hai'), col3: col('Ba'), col4: [] })]);
  expect(await screen.findByText('Một')).toBeInTheDocument();
  expect(screen.getByText('Hai')).toBeInTheDocument();
  expect(screen.queryByText('Ba')).toBeNull();
});

it('nút trống chữ thì không hiện', () => {
  const { container } = show([block('ImageText', { title: 'Xưởng', buttonLabel: '' }), block('Button', { label: '' })]);
  expect(screen.getByText('Xưởng')).toBeInTheDocument();
  expect(container.querySelectorAll('a, button')).toHaveLength(0);
});

it('đoạn văn giữ định dạng', async () => {
  show([block('RichText', { content: '<p>Gỗ <strong>tự nhiên</strong></p>' })]);
  expect((await screen.findByText('tự nhiên')).tagName).toBe('STRONG');
});

it('bộ ảnh: ảnh có link thì bấm được', async () => {
  show([block('Gallery', { images: [{ image: '/samples/tu-1.svg', alt: 'Tủ', link: { type: 'category', id: 'cat-tu' } }, { image: '/samples/ghe-1.svg', alt: 'Ghế' }] })]);
  expect(await screen.findByRole('link', { name: 'Tủ' })).toHaveAttribute('href', '/danh-muc/tu');
  expect(screen.getByRole('img', { name: 'Ghế' })).toBeInTheDocument();
  expect(screen.getAllByRole('link')).toHaveLength(1);
});

it('trang chủ và trang đã xuất bản hiện trên website, trang nháp thì không', async () => {
  const home = renderApp('/');
  expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument();
  await waitFor(() => expect(document.title).toBe('Trang chủ | Nội Thất Mộc An'));
  home.unmount();
  const about = renderApp('/gioi-thieu');
  await waitFor(() => expect(document.title).toBe('Giới thiệu | Nội Thất Mộc An'));
  about.unmount();
  renderApp('/bo-suu-tap-moi');
  expect(await screen.findByText('Không tìm thấy trang')).toBeInTheDocument();
});
