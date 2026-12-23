import { Checkbox, Flex, Input, Select, Typography } from 'antd';
import { useState } from 'react';
import { usePages } from '../../api/pages';
import { useLinkTarget } from '../../api/site';
import { isSafeUrl } from '../../lib/link';
import type { Link } from '../../types';
import { asField, type InputProps } from './asField';
import { CategoryInput } from './CategoryField';
import { ProductInput } from './ProductField';

type LinkType = Link['type'] | 'none';

const TYPES: { value: LinkType; label: string }[] = [
  { value: 'none', label: 'Không có link' },
  { value: 'product', label: 'Sản phẩm' },
  { value: 'category', label: 'Danh mục' },
  { value: 'page', label: 'Trang' },
  { value: 'url', label: 'Đường dẫn khác' },
];

function PageInput({ value, onChange }: InputProps<string>) {
  const { data, isPending } = usePages();
  const options = (data ?? []).map((p) => ({ value: p.id, label: p.status === 'draft' ? `${p.title} (Nháp)` : p.title }));
  if (value && !options.some((o) => o.value === value)) options.push({ value, label: data ? 'Trang đã xóa' : 'Đang tải…' });
  return (
    <Select
      aria-label="Chọn trang"
      placeholder="Chọn trang"
      allowClear
      showSearch={{ optionFilterProp: 'label' }}
      style={{ width: '100%' }}
      loading={isPending}
      options={options}
      value={value || undefined}
      onChange={(v?: string) => onChange(v ?? '')}
    />
  );
}

function UrlInput({ value, onChange }: InputProps<string>) {
  // Chữ đang gõ mà chưa hợp lệ chỉ nằm ở đây, không được lưu vào trang.
  const [draft, setDraft] = useState<string>();
  const invalid = !!draft;
  return (
    <div>
      <Input
        aria-label="Địa chỉ"
        placeholder="https://... hoặc /duong-dan"
        status={invalid ? 'error' : undefined}
        value={draft ?? value}
        onChange={(e) => {
          const text = e.target.value.trim();
          const ok = text === '' || isSafeUrl(text);
          setDraft(ok ? undefined : text);
          if (ok) onChange(text);
        }}
      />
      {invalid && <Typography.Text type="danger">Đường dẫn không hợp lệ</Typography.Text>}
    </div>
  );
}

const TARGETS = { product: ProductInput, category: CategoryInput, page: PageInput };

export function LinkInput({ value, onChange }: InputProps<Link | undefined>) {
  // Giữ loại vừa chọn trong lúc chưa chọn đích, vì link thiếu đích không được lưu.
  const [pending, setPending] = useState<LinkType>('none');
  const type = value?.type ?? pending;
  const broken = useLinkTarget(value).error?.status === 404;
  const newTab = value?.newTab ? { newTab: true } : {};

  const setTarget = (target: string) => {
    if (type === 'none') return;
    setPending(type);
    if (!target) onChange(undefined);
    else onChange(type === 'url' ? { type, url: target, ...newTab } : { type, id: target, ...newTab });
  };
  const Target = type === 'none' || type === 'url' ? null : TARGETS[type];

  return (
    <Flex vertical gap={8}>
      <Select
        aria-label="Loại link"
        style={{ width: '100%' }}
        options={TYPES}
        value={type}
        onChange={(next) => {
          setPending(next);
          onChange(undefined);
        }}
      />
      {Target && <Target value={value && value.type !== 'url' ? value.id : ''} onChange={setTarget} />}
      {type === 'url' && <UrlInput value={value?.type === 'url' ? value.url : ''} onChange={setTarget} />}
      {broken && <Typography.Text type="danger">Link hỏng: đích đã bị xóa hoặc chưa xuất bản</Typography.Text>}
      {value && (
        <Checkbox
          checked={!!value.newTab}
          onChange={(e) => {
            const { newTab: _old, ...rest } = value;
            onChange((e.target.checked ? { ...rest, newTab: true } : rest) as Link);
          }}
        >
          Mở ở tab mới
        </Checkbox>
      )}
    </Flex>
  );
}

export const linkField = (label: string) => asField<Link | undefined>(label, LinkInput);
