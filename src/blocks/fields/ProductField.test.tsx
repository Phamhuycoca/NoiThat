import { screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { updateDb } from '../../mocks/db';
import { renderUi } from '../../test/renderApp';
import { CategoriesInput } from './CategoryField';
import { ProductsInput } from './ProductField';

function setup(Input: typeof ProductsInput, initial: string[]) {
  const onChange = vi.fn();
  function Demo() {
    const [value, setValue] = useState(initial);
    return <Input value={value} onChange={(v) => { onChange(v); setValue(v); }} />;
  }
  return { ...renderUi(<Demo />), onChange };
}
const option = (name: string) => screen.findByText(name, { selector: '.ant-select-item-option-content' });

it('giữ thứ tự chọn, tìm không cần dấu', async () => {
  const { user, onChange } = setup(ProductsInput, []);
  const input = screen.getByLabelText('Chọn sản phẩm');
  await user.click(input);
  await user.type(input, 'trang an');
  await user.click(await option('Sofa da Tràng An'));
  await user.type(input, 'don trong');
  await user.click(await option('Ghế đôn Trống'));
  expect(onChange).toHaveBeenLastCalledWith(['sp-sofa-4', 'sp-ghe-5']);
});

it('sản phẩm đã xóa hoặc đang ẩn được ghi rõ và gỡ ra được', async () => {
  updateDb((db) => void (db.products.find((p) => p.id === 'sp-ghe-5')!.visible = false));
  const { user, onChange, container } = setup(ProductsInput, ['da-xoa', 'sp-ghe-5', 'sp-sofa-4']);
  expect(await screen.findByText('Sản phẩm đã xóa')).toBeInTheDocument();
  expect(screen.getByText('Ghế đôn Trống (đang ẩn)')).toBeInTheDocument();
  await user.click(container.querySelector('.ant-select-selection-item-remove')!);
  expect(onChange).toHaveBeenLastCalledWith(['sp-ghe-5', 'sp-sofa-4']);
});

it('chọn nhiều danh mục', async () => {
  const { user, onChange } = setup(CategoriesInput, ['da-xoa']);
  await waitFor(() => expect(screen.getByText('Danh mục đã xóa')).toBeInTheDocument());
  await user.click(screen.getByLabelText('Chọn danh mục'));
  await user.click(await option('Tủ'));
  expect(onChange).toHaveBeenLastCalledWith(['da-xoa', 'cat-tu']);
});
