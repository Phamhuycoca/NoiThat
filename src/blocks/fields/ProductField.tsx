import { Select } from 'antd';
import { useState } from 'react';
import { useProducts } from '../../api/products';
import { useDebounced } from '../../lib/useDebounced';
import { asField, type InputProps } from './asField';

/** Tên hiện tại của các sản phẩm đã chọn, kể cả khi chúng đã bị xóa hoặc ẩn. */
function useProductOptions(selected: string[]) {
  const [search, setSearch] = useState('');
  const q = useDebounced(search);
  const found = useProducts({ q, visible: true, sort: 'name', pageSize: 30 }, { keepPrevious: true });
  const chosen = useProducts({ ids: selected, pageSize: 100 }, { enabled: selected.length > 0, keepPrevious: true });

  const options = (found.data?.items ?? []).map((p) => ({ value: p.id, label: p.name }));
  for (const id of selected) {
    const product = chosen.data?.items.find((p) => p.id === id);
    if (options.some((o) => o.value === id)) continue;
    const missing = chosen.data && !chosen.isPlaceholderData ? 'Sản phẩm đã xóa' : 'Đang tải…';
    options.push({ value: id, label: product ? `${product.name}${product.visible ? '' : ' (đang ẩn)'}` : missing });
  }
  return { options, loading: found.isFetching, showSearch: { filterOption: false as const, onSearch: setSearch } };
}

export function ProductInput({ value, onChange }: InputProps<string>) {
  return (
    <Select
      {...useProductOptions(value ? [value] : [])}
      aria-label="Chọn sản phẩm"
      placeholder="Chọn sản phẩm"
      allowClear
      style={{ width: '100%' }}
      value={value || undefined}
      onChange={(v?: string) => onChange(v ?? '')}
    />
  );
}

export function ProductsInput({ value = [], onChange }: InputProps<string[]>) {
  return (
    <Select
      {...useProductOptions(value)}
      mode="multiple"
      aria-label="Chọn sản phẩm"
      placeholder="Chọn sản phẩm"
      style={{ width: '100%' }}
      value={value}
      onChange={onChange}
    />
  );
}

export const productField = (label: string) => asField<string>(label, ProductInput);
export const productsField = (label: string) => asField<string[]>(label, ProductsInput);
