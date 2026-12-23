import { Tag } from 'antd';
import type { PageStatus } from '../../types';

const TEXT: Record<PageStatus, [string, string]> = {
  draft: ['default', 'Nháp'],
  published: ['green', 'Đã xuất bản'],
  changed: ['orange', 'Có thay đổi chưa xuất bản'],
};

export function StatusTag({ status }: { status: PageStatus }) {
  const [color, text] = TEXT[status];
  return <Tag color={color}>{text}</Tag>;
}
