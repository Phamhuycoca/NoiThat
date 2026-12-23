import { useQuery } from '@tanstack/react-query';
import type { Category } from '../types';
import { api } from './client';
import { useApiMutation } from './query';

export type CategoryInput = Omit<Category, 'id'>;

export function useCategories(query: { slug?: string } = {}) {
  return useQuery({ queryKey: ['categories', query], queryFn: () => api<Category[]>('/categories', { query }) });
}

export const useSaveCategory = () =>
  useApiMutation(({ id, input }: { id?: string; input: CategoryInput }) =>
    id
      ? api<Category>(`/categories/${id}`, { method: 'PUT', body: input })
      : api<Category>('/categories', { method: 'POST', body: input }),
  );

export const useDeleteCategory = () => useApiMutation((id: string) => api(`/categories/${id}`, { method: 'DELETE' }));
