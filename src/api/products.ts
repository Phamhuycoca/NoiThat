import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { Paged, Product } from '../types';
import { api } from './client';
import { useApiMutation } from './query';

export interface ProductQuery {
  categoryId?: string;
  q?: string;
  slug?: string;
  ids?: string[];
  onSale?: boolean;
  visible?: boolean;
  sort?: 'newest' | 'priceAsc' | 'priceDesc' | 'name';
  page?: number;
  pageSize?: number;
}
export type ProductInput = Omit<Product, 'id' | 'createdAt' | 'updatedAt'>;

export function useProducts(query: ProductQuery, opts: { enabled?: boolean; keepPrevious?: boolean } = {}) {
  return useQuery({
    queryKey: ['products', query],
    queryFn: () => api<Paged<Product>>('/products', { query }),
    enabled: opts.enabled,
    placeholderData: opts.keepPrevious ? keepPreviousData : undefined,
  });
}

export const useSaveProduct = () =>
  useApiMutation(({ id, input }: { id?: string; input: ProductInput }) =>
    id
      ? api<Product>(`/products/${id}`, { method: 'PUT', body: input })
      : api<Product>('/products', { method: 'POST', body: input }),
  );

export const useDeleteProduct = () => useApiMutation((id: string) => api(`/products/${id}`, { method: 'DELETE' }));
