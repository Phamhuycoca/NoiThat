import type { ReactNode } from 'react';
import { Link as RouterLink } from 'react-router';
import { useLinkTarget } from '../api/site';
import { isSafeUrl } from '../lib/link';
import type { Link } from '../types';
import { useRenderMode } from './RenderMode';
import ui from './ui.module.css';

interface Props {
  link?: Link;
  className?: string;
  children: ReactNode;
}

/** Link tới sản phẩm, danh mục, trang hoặc URL. Đích không còn thì chỉ hiện chữ. */
export function SmartLink({ link, className, children }: Props) {
  const mode = useRenderMode();
  const target = useLinkTarget(link);
  const href = link?.type === 'url' ? (isSafeUrl(link.url) ? link.url : undefined) : link && target.data?.href;

  if (!href) {
    const broken = !!link && (link.type === 'url' || target.error?.status === 404);
    return (
      <span className={className}>
        {children}
        {broken && mode === 'edit' && <span className={ui.warning}>Link hỏng: đích đã bị xóa hoặc chưa xuất bản</span>}
      </span>
    );
  }

  const props = {
    className,
    ...(link?.newTab && { target: '_blank', rel: 'noopener noreferrer' }),
    // Trong trình dựng, bấm để chọn khối chứ không rời trang.
    ...(mode === 'edit' && { onClick: (e: React.MouseEvent) => e.preventDefault() }),
  };
  return href.startsWith('/') ? (
    <RouterLink to={href} {...props}>
      {children}
    </RouterLink>
  ) : (
    <a href={href} {...props}>
      {children}
    </a>
  );
}
