import type { ComponentConfig } from '@puckeditor/core';
import { SmartLink } from '../site/SmartLink';
import ui from '../site/ui.module.css';
import type { Link } from '../types';
import { linkField } from './fields';
import { EditorHint } from './Section';

export interface ButtonProps {
  label: string;
  link?: Link;
  variant: 'primary' | 'outline';
}

export const ButtonBlock: ComponentConfig<ButtonProps> = {
  label: 'Nút',
  fields: {
    label: { type: 'text', label: 'Chữ trên nút' },
    link: linkField('Link'),
    variant: {
      type: 'radio',
      label: 'Kiểu',
      options: [
        { label: 'Nền đậm', value: 'primary' },
        { label: 'Viền', value: 'outline' },
      ],
    },
  },
  defaultProps: { label: 'Xem thêm', variant: 'primary' },
  render: ({ label, link, variant }) =>
    label ? (
      <div className={ui.container} style={{ paddingBlock: 12, textAlign: 'center' }}>
        <SmartLink link={link} className={variant === 'outline' ? ui.outline : ui.button}>
          {label}
        </SmartLink>
      </div>
    ) : (
      <EditorHint>Nhập chữ cho nút</EditorHint>
    ),
};
