import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useRenderMode } from './RenderMode';

/** Link tới một đường dẫn đã biết trong website; trong trình dựng thì bấm không rời trang. */
export function SiteLink({ to, className, children }: { to: string; className?: string; children: ReactNode }) {
  const editing = useRenderMode() === 'edit';
  return (
    <Link to={to} className={className} onClick={editing ? (e) => e.preventDefault() : undefined}>
      {children}
    </Link>
  );
}
