import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import type { ApiError } from '../api/client';
import ui from './ui.module.css';

interface Props<T> {
  query: UseQueryResult<T, ApiError>;
  isEmpty: (data: T) => boolean;
  emptyText: string;
  children: (data: T) => ReactNode;
}

/** Trạng thái đang tải, lỗi và trống dùng chung cho mọi khối lấy dữ liệu. */
export function DataState<T>({ query, isEmpty, emptyText, children }: Props<T>) {
  if (query.data !== undefined) {
    return isEmpty(query.data) ? <p className={ui.state}>{emptyText}</p> : <>{children(query.data)}</>;
  }
  if (query.isError) {
    return (
      <div className={ui.state}>
        <p>Không tải được dữ liệu. {query.error.message}</p>
        <button type="button" className={ui.outline} onClick={() => void query.refetch()}>
          Thử lại
        </button>
      </div>
    );
  }
  return (
    <p role="status" className={ui.state}>
      Đang tải…
    </p>
  );
}
