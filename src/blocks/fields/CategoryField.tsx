import { Select } from 'antd';
import { useCategories } from '../../api/categories';
import { asField, type InputProps } from './asField';

function useCategoryOptions(selected: string[]) {
  const { data, isPending } = useCategories();
  const options = (data ?? []).map((c) => ({ value: c.id, label: c.name }));
  for (const id of selected) {
    if (!options.some((o) => o.value === id)) options.push({ value: id, label: data ? 'Danh mục đã xóa' : 'Đang tải…' });
  }
  return { options, loading: isPending, showSearch: { optionFilterProp: 'label' } };
}

export function CategoryInput({ value, onChange }: InputProps<string>) {
  return (
    <Select
      {...useCategoryOptions(value ? [value] : [])}
      aria-label="Chọn danh mục"
      placeholder="Chọn danh mục"
      allowClear
      style={{ width: '100%' }}
      value={value || undefined}
      onChange={(v?: string) => onChange(v ?? '')}
    />
  );
}

export function CategoriesInput({ value = [], onChange }: InputProps<string[]>) {
  return (
    <Select
      {...useCategoryOptions(value)}
      mode="multiple"
      aria-label="Chọn danh mục"
      placeholder="Để trống là tất cả danh mục"
      style={{ width: '100%' }}
      value={value}
      onChange={onChange}
    />
  );
}

export const categoryField = (label: string) => asField<string>(label, CategoryInput);
export const categoriesField = (label: string) => asField<string[]>(label, CategoriesInput);
