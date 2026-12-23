import { screen, waitFor, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { readDb } from '../../mocks/db';
import { renderApp } from '../../test/renderApp';
// Nạp sẵn antd ở đây để thời gian nạp không tính vào thời gian chờ của test.
import '../AdminLayout';
import '../AdminRoot';
import './ProductsPage';

async function openCreate() {
  const app = renderApp('/admin/products');
  await app.user.click(await screen.findByRole('button', { name: /Thêm sản phẩm/ }));
  const form = within(await screen.findByRole('dialog'));
  return { ...app, form };
}
async function chooseCategory(user: Awaited<ReturnType<typeof openCreate>>['user'], form: ReturnType<typeof within>, name: string) {
  await user.click(form.getByLabelText('Danh mục'));
  await user.click(await screen.findByText(name, { selector: '.ant-select-item-option-content' }));
}

it('đường dẫn tự theo tên cho tới khi người dùng sửa', async () => {
  const { user, form } = await openCreate();
  const slug = form.getByLabelText('Đường dẫn');
  await user.type(form.getByLabelText('Tên sản phẩm'), 'Sofa Góc');
  expect(slug).toHaveValue('sofa-goc');
  await user.type(slug, '-moi');
  await user.type(form.getByLabelText('Tên sản phẩm'), ' Lớn');
  expect(slug).toHaveValue('sofa-goc-moi');
});

it('dán giá có dấu chấm thì lưu thành số', async () => {
  const { user, form } = await openCreate();
  await user.type(form.getByLabelText('Tên sản phẩm'), 'Kệ Sao');
  await chooseCategory(user, form, 'Tủ');
  await user.click(form.getByLabelText('Giá gốc'));
  await user.paste('12.500.000');
  await user.click(form.getByRole('button', { name: 'Lưu' }));
  await waitFor(() => expect(readDb().products.find((p) => p.name === 'Kệ Sao')?.price).toBe(12_500_000));
});

it('xóa trắng giá khuyến mãi thì sản phẩm hết giảm giá', async () => {
  const { user } = renderApp('/admin/products');
  await user.type(await screen.findByPlaceholderText('Tìm theo tên hoặc mã'), 'Tràng An');
  await waitFor(() => expect(screen.getAllByRole('button', { name: 'Sửa' })).toHaveLength(1));
  await user.click(screen.getByRole('button', { name: 'Sửa' }));
  const form = within(await screen.findByRole('dialog'));
  await waitFor(() => expect(form.getByLabelText('Giá khuyến mãi')).toHaveValue('37.500.000'));
  await user.clear(form.getByLabelText('Giá khuyến mãi'));
  await user.click(form.getByRole('button', { name: 'Lưu' }));
  await waitFor(() => expect(readDb().products.find((p) => p.id === 'sp-sofa-4')?.salePrice).toBeNull());
});

it('lỗi trùng đường dẫn hiện ở đúng ô, dữ liệu đã nhập còn nguyên', async () => {
  const { user, form } = await openCreate();
  await user.type(form.getByLabelText('Tên sản phẩm'), 'Kệ Sao');
  await user.clear(form.getByLabelText('Đường dẫn'));
  await user.click(form.getByLabelText('Đường dẫn'));
  await user.paste('sofa-da-trang-an');
  await chooseCategory(user, form, 'Tủ');
  await user.type(form.getByLabelText('Giá gốc'), '500000');
  await user.click(form.getByRole('button', { name: 'Lưu' }));
  expect(await form.findByText('Đường dẫn này đã được dùng')).toBeInTheDocument();
  expect(form.getByLabelText('Tên sản phẩm')).toHaveValue('Kệ Sao');
});
