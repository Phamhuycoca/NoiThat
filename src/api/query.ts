import { QueryClient, useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiError } from './client';

declare module '@tanstack/react-query' {
  interface Register {
    defaultError: ApiError;
  }
}

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Lỗi 4xx có thử lại cũng vậy; lỗi khác thử thêm một lần.
        retry: (count, error) => import.meta.env.MODE !== 'test' && count < 1 && !(error.status >= 400 && error.status < 500),
      },
    },
  });
}

/** Mutation nào thành công cũng làm mới mọi dữ liệu: tên, giá, slug xuất hiện ở khắp nơi. */
export function useApiMutation<TInput, TOutput>(mutationFn: (input: TInput) => Promise<TOutput>) {
  const client = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => void client.invalidateQueries() });
}
