import { screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { renderUi } from '../../test/renderApp';
import type { Link } from '../../types';
import { linkField, LinkInput } from './LinkField';

function setup(initial?: Link) {
  const onChange = vi.fn();
  function Demo() {
    const [value, setValue] = useState(initial);
    return <LinkInput value={value} onChange={(v) => { onChange(v); setValue(v); }} />;
  }
  const view = renderUi(<Demo />);
  const choose = async (field: string, option: string | RegExp) => {
    await view.user.click(screen.getByLabelText(field));
    await view.user.click(await screen.findByText(option, { selector: '.ant-select-item-option-content' }));
  };
  return { ...view, onChange, choose };
}

it('chọn loại rồi chọn sản phẩm', async () => {
  const { choose, onChange, user } = setup();
  await choose('Loại link', 'Sản phẩm');
  await user.type(screen.getByLabelText('Chọn sản phẩm'), 'don trong');
  await choose('Chọn sản phẩm', 'Ghế đôn Trống');
  expect(onChange).toHaveBeenLastCalledWith({ type: 'product', id: 'sp-ghe-5' });
});

it('URL nguy hiểm báo lỗi và không được lưu, URL đúng thì lưu', async () => {
  const { choose, onChange, user } = setup();
  await choose('Loại link', 'Đường dẫn khác');
  onChange.mockClear();
  const input = screen.getByLabelText('Địa chỉ');
  await user.click(input);
  await user.paste('javascript:alert(1)');
  expect(screen.getByText('Đường dẫn không hợp lệ')).toBeInTheDocument();
  expect(onChange).not.toHaveBeenCalled();
  await user.clear(input);
  await user.paste('/lien-he');
  expect(onChange).toHaveBeenLastCalledWith({ type: 'url', url: '/lien-he' });
  expect(screen.queryByText('Đường dẫn không hợp lệ')).toBeNull();
});

it('đổi loại thì xóa đích cũ, bỏ link được', async () => {
  const { choose, onChange } = setup({ type: 'product', id: 'sp-ghe-5' });
  await choose('Loại link', 'Danh mục');
  expect(onChange).toHaveBeenLastCalledWith(undefined);
  await choose('Chọn danh mục', 'Giường');
  expect(onChange).toHaveBeenLastCalledWith({ type: 'category', id: 'cat-giuong' });
  await choose('Loại link', 'Không có link');
  expect(onChange).toHaveBeenLastCalledWith(undefined);
  expect(screen.queryByLabelText('Chọn danh mục')).toBeNull();
});

it('mở tab mới', async () => {
  const { user, onChange } = setup({ type: 'url', url: 'https://a.vn' });
  await user.click(screen.getByLabelText('Mở ở tab mới'));
  expect(onChange).toHaveBeenLastCalledWith({ type: 'url', url: 'https://a.vn', newTab: true });
});

it('trang nháp được ghi rõ, chọn thì cảnh báo', async () => {
  const { choose } = setup();
  await choose('Loại link', 'Trang');
  await choose('Chọn trang', 'Bộ sưu tập mới (Nháp)');
  expect(await screen.findByText('Link hỏng: đích đã bị xóa hoặc chưa xuất bản')).toBeInTheDocument();
});

it('dùng được làm trường của Puck', async () => {
  const field = linkField('Link của nút');
  const onChange = vi.fn();
  renderUi(field.render({ field, name: 'link', id: 'f1', value: { type: 'page', id: 'page-about' }, onChange }));
  expect(screen.getByText('Link của nút')).toBeInTheDocument();
  await waitFor(() => expect(screen.getByText('Giới thiệu')).toBeInTheDocument());
});
