import { type CustomField, FieldLabel } from '@puckeditor/core';
import type { ComponentType } from 'react';

export interface InputProps<T> {
  value: T;
  onChange: (value: T) => void;
}

/** Biến một ô nhập thành trường trong bảng thuộc tính của Puck. */
export function asField<T>(label: string, Input: ComponentType<InputProps<T>>): CustomField<T> {
  return {
    type: 'custom',
    label,
    render: ({ value, onChange }) => (
      <FieldLabel label={label} el="div">
        <Input value={value} onChange={(v) => onChange(v)} />
      </FieldLabel>
    ),
  };
}
