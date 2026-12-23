import { screen, waitFor, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { readDb } from '../../mocks/db';
import { renderApp } from '../../test/renderApp';
// Nạp sẵn antd ở đây để thời gian nạp không tính vào thời gian chờ của test.
import '../AdminLayout';
import '../AdminRoot';
import './CategoriesPage';

const row = async (name: string) => within((await screen.findByText(name, { selector: 'td *, td' })).closest('tr')!);

it('không xóa được danh mục còn hàng và nói rõ lý do', async () => {
  const { user } = renderApp('/admin/categories');
  await user.click((await row('Sofa')).getByRole('button', { name: 'Xóa' }));
  await user.click(await screen.findByRole('button', { name: 'Xóa danh mục' }));
  expect(await screen.findByText('Danh mục còn 5 sản phẩm, chưa xóa được')).toBeInTheDocument();
  expect(readDb().categories).toHaveLength(6);
});

it('thêm danh mục mới', async () => {
  const { user } = renderApp('/admin/categories');
  await user.click(await screen.findByRole('button', { name: /Thêm danh mục/ }));
  const form = within(await screen.findByRole('dialog'));
  await user.type(form.getByLabelText('Tên danh mục'), 'Kệ sách');
  await user.click(form.getByRole('button', { name: 'Lưu' }));
  await waitFor(() => expect(readDb().categories.at(-1)).toMatchObject({ name: 'Kệ sách', slug: 'ke-sach', order: 7 }));
});

it('khôi phục dữ liệu mẫu phải xác nhận', async () => {
  const { user } = renderApp('/admin/categories');
  await user.click(await screen.findByRole('button', { name: /Thêm danh mục/ }));
  const form = within(await screen.findByRole('dialog'));
  await user.type(form.getByLabelText('Tên danh mục'), 'Tạm');
  await user.click(form.getByRole('button', { name: 'Lưu' }));
  await waitFor(() => expect(readDb().categories).toHaveLength(7));
  await user.click(screen.getByRole('button', { name: /Khôi phục dữ liệu mẫu/ }));
  expect(readDb().categories).toHaveLength(7);
  await user.click(await screen.findByRole('button', { name: 'Khôi phục' }));
  await waitFor(() => expect(readDb().categories).toHaveLength(6));
});
