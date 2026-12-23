import { useQuery } from '@tanstack/react-query';
import type { Page, PageDetail, PageSummary, PublicPage } from '../types';
import { api } from './client';
import { useApiMutation } from './query';

export type PagePatch = Partial<Pick<Page, 'title' | 'slug' | 'draft'>>;
export type PageAction = 'publish' | 'unpublish' | 'home' | 'duplicate';

export const usePages = () => useQuery({ queryKey: ['pages'], queryFn: () => api<PageSummary[]>('/pages') });

export const usePage = (id: string) =>
  useQuery({ queryKey: ['pages', id], queryFn: () => api<PageDetail>(`/pages/${id}`) });

/** slug = null là trang chủ. */
export const usePublicPage = (slug: string | null) =>
  useQuery({
    queryKey: ['public-page', slug],
    queryFn: () => api<PublicPage>(slug === null ? '/public/home' : `/public/pages/${encodeURIComponent(slug)}`),
  });

export const useCreatePage = () =>
  useApiMutation((input: { title: string; slug?: string }) => api<PageDetail>('/pages', { method: 'POST', body: input }));

export const useUpdatePage = () =>
  useApiMutation(({ id, patch }: { id: string; patch: PagePatch }) =>
    api<PageDetail>(`/pages/${id}`, { method: 'PATCH', body: patch }),
  );

export const usePageAction = () =>
  useApiMutation(({ id, action }: { id: string; action: PageAction }) =>
    api<PageDetail>(`/pages/${id}/${action}`, { method: 'POST' }),
  );

export const useDeletePage = () => useApiMutation((id: string) => api(`/pages/${id}`, { method: 'DELETE' }));
