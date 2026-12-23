import { screen, waitFor, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { readDb } from '../../mocks/db';
import { renderApp } from '../../test/renderApp';
// Nạp sẵn antd để thời gian nạp không tính vào thời gian chờ của test.
import '../AdminLayout';
import '../AdminRoot';
import './SitePage';

async function open() {
  const app = renderApp('/admin/site');
  const header = within(await screen.findByRole('region', { name: 'Menu đầu trang' }));
  const row = (n: number) => within(header.getAllByRole('group')[n]);
  const save = () => app.user.click(screen.getByRole('button', { name: 'Lưu' }));
  const choose = async (scope: ReturnType<typeof within>, field: string, option: string) => {
    await app.user.click(scope.getByLabelText(field));
    const options = await screen.findAllByText(option, { selector: '.ant-select-item-option-content' });
    await app.user.click(options.at(-1)!);
  };
  return { ...app, header, row, save, choose };
}
const labels = () => readDb().site.headerMenu.map((m) => m.label);

it('thêm mục menu rồi thấy ngay trên website', async () => {
  const { user, header, row, save, choose, unmount } = await open();
  await user.click(header.getByRole('button', { name: /Thêm mục/ }));
  await user.type(row(6).getByLabelText('Tên mục'), 'Tủ kệ');
  await choose(row(6), 'Loại link', 'Danh mục');
  await choose(row(6), 'Chọn danh mục', 'Tủ');
  await save();
  await waitFor(() => expect(readDb().site.headerMenu.at(-1)).toEqual({ label: 'Tủ kệ', link: { type: 'category', id: 'cat-tu' } }));
  unmount();
  renderApp('/danh-muc/ghe');
  expect(await screen.findByRole('link', { name: 'Tủ kệ' })).toHaveAttribute('href', '/danh-muc/tu');
});

it('mục thiếu tên hoặc thiếu link báo lỗi đúng dòng và không lưu', async () => {
  const { user, header, row, save } = await open();
  await user.clear(row(1).getByLabelText('Tên mục'));
  await user.click(header.getByRole('button', { name: /Thêm mục/ }));
  await user.type(row(6).getByLabelText('Tên mục'), 'Thiếu link');
  await save();
  expect(await row(1).findByText('Vui lòng nhập tên mục')).toBeInTheDocument();
  expect(await row(6).findByText('Vui lòng chọn link')).toBeInTheDocument();
  expect(row(0).queryByText(/Vui lòng/)).toBeNull();
  expect(labels()).toHaveLength(6);
});

it('đổi thứ tự và xóa mục', async () => {
  const { user, row, save } = await open();
  expect(row(0).getByRole('button', { name: 'Lên' })).toBeDisabled();
  expect(row(5).getByRole('button', { name: 'Xuống' })).toBeDisabled();
  await user.click(row(1).getByRole('button', { name: 'Lên' }));
  await user.click(row(5).getByRole('button', { name: 'Xóa mục' }));
  await save();
  await waitFor(() => expect(labels()).toEqual(['Sofa', 'Trang chủ', 'Bàn ăn', 'Giường', 'Khuyến mãi']));
});

it('sửa thông tin công ty, tên công ty là bắt buộc', async () => {
  const { user, save } = await open();
  const name = screen.getByLabelText('Tên công ty');
  await user.clear(name);
  await save();
  expect(await screen.findByText('Vui lòng nhập tên công ty')).toBeInTheDocument();
  expect(readDb().site.companyName).toBe('Nội Thất Mộc An');
  await user.type(name, 'Gỗ Mới');
  await user.clear(screen.getByLabelText('Điện thoại'));
  await user.type(screen.getByLabelText('Điện thoại'), '0988 000 111');
  await save();
  await waitFor(() => expect(readDb().site).toMatchObject({ companyName: 'Gỗ Mới', phone: '0988 000 111' }));
  expect(readDb().site.footerLinks).toHaveLength(4);
});

it('khôi phục dữ liệu mẫu thì rời form đang mở, tránh lưu đè dữ liệu cũ', async () => {
  const { user, router } = await open();
  await user.click(screen.getByRole('button', { name: /Khôi phục dữ liệu mẫu/ }));
  await user.click(await screen.findByRole('button', { name: 'Khôi phục' }));
  await waitFor(() => expect(router.state.location.pathname).toBe('/admin/pages'));
});
