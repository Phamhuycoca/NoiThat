import { useQuery } from '@tanstack/react-query';
import type { Link, MediaItem, Site } from '../types';
import { api } from './client';
import { useApiMutation } from './query';

export const useSite = () => useQuery({ queryKey: ['site'], queryFn: () => api<Site>('/site') });

export const useSaveSite = () => useApiMutation((site: Site) => api<Site>('/site', { method: 'PUT', body: site }));

export const useMedia = () => useQuery({ queryKey: ['media'], queryFn: () => api<MediaItem[]>('/media') });

/** Đường dẫn hiện tại của một link nội bộ. Lỗi 404 nghĩa là đích đã xóa, bị ẩn hoặc chưa xuất bản. */
export function useLinkTarget(link: Link | undefined) {
  const internal = link && link.type !== 'url' && link.id ? link : undefined;
  return useQuery({
    queryKey: ['link', internal?.type, internal?.id],
    queryFn: () => api<{ href: string; label: string }>(`/public/links/${internal!.type}/${encodeURIComponent(internal!.id)}`),
    enabled: !!internal,
  });
}

export const useResetData = () => useApiMutation((_: void) => api('/dev/reset', { method: 'POST' }));
