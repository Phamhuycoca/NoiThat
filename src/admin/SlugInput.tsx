import { Input } from 'antd';
import { useState } from 'react';
import { slugify } from '../lib/slug';

interface Props {
  id?: string;
  /** Tên dùng để tự sinh đường dẫn khi ô này để trống. */
  source?: string;
  value?: string;
  onChange?: (value: string) => void;
  prefix?: string;
}

/** Để trống nghĩa là "tự động": hiện đường dẫn gợi ý, còn máy chủ quyết định bản không trùng. */
export function SlugInput({ id, source = '', value, onChange, prefix = '/' }: Props) {
  const [focused, setFocused] = useState(false);
  const suggestion = source.trim() ? slugify(source) : '';
  // Đang gõ mà xóa hết thì để ô trống, không chèn lại gợi ý ngay dưới tay người dùng.
  const shown = value === '' && focused ? '' : value || suggestion;
  return (
    <Input
      id={id}
      prefix={prefix}
      value={shown}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onChange={(e) => onChange?.(e.target.value)}
    />
  );
}
