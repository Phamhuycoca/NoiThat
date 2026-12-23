import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { updateDb } from '../mocks/db';
import { renderApp } from '../test/renderApp';

const price = (text: string) => (_: string, el: Element | null) => el?.children.length === 0 && el.textContent?.replace(/\s/g, ' ') === text;

it('hiện giá khuyến mãi, giá gốc gạch ngang và nút gọi', async () => {
  updateDb((db) => void (db.site.phone = '0901 234 567'));
  renderApp('/san-pham/sofa-da-trang-an');
  expect(await screen.findByRole('heading', { level: 1, name: 'Sofa da Tràng An' })).toBeInTheDocument();
  expect(screen.getByText(price('37.500.000 ₫'))).toBeInTheDocument();
  expect(screen.getByText(price('42.000.000 ₫')).tagName).toBe('DEL');
  expect(await screen.findByRole('link', { name: /Gọi/ })).toHaveAttribute('href', 'tel:0901234567');
});

it('sản phẩm ẩn hoặc không có thì báo không tìm thấy', async () => {
  updateDb((db) => void (db.products.find((p) => p.slug === 'sofa-da-trang-an')!.visible = false));
  const view = renderApp('/san-pham/sofa-da-trang-an');
  expect(await screen.findByText('Không tìm thấy trang')).toBeInTheDocument();
  view.unmount();
  renderApp('/san-pham/khong-co');
  expect(await screen.findByText('Không tìm thấy trang')).toBeInTheDocument();
});

it('trang danh mục chỉ hiện sản phẩm đang bán của danh mục đó', async () => {
  updateDb((db) => void (db.products.find((p) => p.id === 'sp-ghe-1')!.visible = false));
  renderApp('/danh-muc/ghe');
  expect(await screen.findByRole('heading', { level: 1, name: 'Ghế' })).toBeInTheDocument();
  expect(await screen.findByText('Ghế đôn Trống')).toBeInTheDocument();
  expect(screen.queryByText('Ghế ăn lưng cong Lá')).toBeNull();
  expect(screen.getAllByRole('article')).toHaveLength(4);
});

it('menu và chân trang lấy từ thông tin website', async () => {
  renderApp('/danh-muc/ghe');
  expect(await screen.findByRole('link', { name: 'Bàn ăn' })).toHaveAttribute('href', '/danh-muc/ban-an');
  expect(screen.getAllByText('Nội Thất Mộc An').length).toBeGreaterThan(0);
});
