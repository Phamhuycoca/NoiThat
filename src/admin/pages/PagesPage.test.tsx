import { screen, waitFor, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { readDb, updateDb } from '../../mocks/db';
import { renderApp } from '../../test/renderApp';
// Nạp sẵn antd và Puck để thời gian nạp không tính vào thời gian chờ của test.
import '../AdminLayout';
import '../AdminRoot';
import '../builder/BuilderPage';
import './PagesPage';

const row = async (title: string) => within((await screen.findByRole('link', { name: title })).closest('tr')!);
async function openMenu(title: string) {
  const app = renderApp('/admin/pages');
  await app.user.click((await row(title)).getByRole('button', { name: 'Thao tác khác' }));
  await screen.findByRole('menuitem', { name: 'Nhân bản' });
  return app;
}
const item = (name: string) => screen.getByRole('menuitem', { name });

it('hiện đúng trạng thái từng trang', async () => {
  updateDb((db) => void (db.pages.find((p) => p.id === 'page-about')!.draft = { root: { props: {} }, content: [] }));
  renderApp('/admin/pages');
  expect((await row('Trang chủ')).getByText('Đã xuất bản')).toBeInTheDocument();
  expect((await row('Trang chủ')).getByText('Trang chủ', { selector: '.ant-tag, .ant-tag *' })).toBeInTheDocument();
  expect((await row('Giới thiệu')).getByText('Có thay đổi chưa xuất bản')).toBeInTheDocument();
  expect((await row('Bộ sưu tập mới')).getByText('Nháp')).toBeInTheDocument();
});

it('trang chủ không xóa hay gỡ được', async () => {
  await openMenu('Trang chủ');
  for (const name of ['Xóa', 'Gỡ xuất bản', 'Đặt làm trang chủ']) expect(item(name)).toHaveAttribute('aria-disabled', 'true');
});

it('trang nháp không đặt làm trang chủ được, nhưng nhân bản được', async () => {
  const { user } = await openMenu('Bộ sưu tập mới');
  expect(item('Đặt làm trang chủ')).toHaveAttribute('aria-disabled', 'true');
  expect(item('Gỡ xuất bản')).toHaveAttribute('aria-disabled', 'true');
  await user.click(item('Nhân bản'));
  await waitFor(() => expect(readDb().pages.at(-1)?.title).toBe('Bộ sưu tập mới (bản sao)'));
});

it('xóa trang phải xác nhận', async () => {
  const { user } = await openMenu('Khuyến mãi');
  await user.click(item('Xóa'));
  expect(readDb().pages).toHaveLength(4);
  await user.click(await screen.findByRole('button', { name: 'Xóa trang' }));
  await waitFor(() => expect(readDb().pages).toHaveLength(3));
});

it('tạo trang xong vào thẳng trình dựng', async () => {
  const { user, router } = renderApp('/admin/pages');
  await user.click(await screen.findByRole('button', { name: /Tạo trang/ }));
  const form = within(await screen.findByRole('dialog'));
  await user.type(form.getByLabelText('Tên trang'), 'Liên hệ');
  expect(form.getByLabelText('Đường dẫn')).toHaveValue('lien-he');
  await user.click(form.getByRole('button', { name: 'Tạo' }));
  await waitFor(() => expect(readDb().pages.at(-1)).toMatchObject({ title: 'Liên hệ', slug: 'lien-he' }));
  await waitFor(() => expect(router.state.location.pathname).toBe(`/admin/pages/${readDb().pages.at(-1)!.id}/edit`));
});

it('xem trước hiện bản nháp kèm thanh báo', async () => {
  renderApp('/admin/preview/page-new');
  expect(await screen.findByText(/Bản nháp/)).toBeInTheDocument();
  expect(await screen.findByRole('heading', { level: 1, name: 'Bộ sưu tập mới' })).toBeInTheDocument();
});
