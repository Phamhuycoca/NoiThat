import type { ComponentConfig } from '@puckeditor/core';

export interface SpacerProps {
  size: 'small' | 'medium' | 'large';
}

const HEIGHT = { small: 24, medium: 48, large: 96 };

export const Spacer: ComponentConfig<SpacerProps> = {
  label: 'Khoảng cách',
  fields: {
    size: {
      type: 'radio',
      label: 'Độ cao',
      options: [
        { label: 'Nhỏ', value: 'small' },
        { label: 'Vừa', value: 'medium' },
        { label: 'Lớn', value: 'large' },
      ],
    },
  },
  defaultProps: { size: 'medium' },
  render: ({ size }) => <div style={{ height: HEIGHT[size] ?? HEIGHT.medium }} />,
};
