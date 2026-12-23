export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields?: Record<string, string>,
  ) {
    super(message);
  }
}

/** Dùng API giả trừ khi tắt rõ ràng bằng VITE_USE_MOCK=false. */
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

const BASE = `${(import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')}/api`;

function toSearch(query: object = {}): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') params.set(key, String(value));
    // Danh sách rỗng khác với không lọc: vẫn phải gửi đi.
    if (Array.isArray(value)) params.set(key, value.join(','));
  }
  const text = params.toString();
  return text && `?${text}`;
}

export async function api<T = void>(
  path: string,
  { method = 'GET', body, query }: { method?: string; body?: unknown; query?: object } = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(BASE + path + toSearch(query), {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'NETWORK', 'Không kết nối được máy chủ');
  }
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    throw new ApiError(response.status, data?.code ?? 'UNKNOWN', data?.message ?? 'Có lỗi xảy ra, vui lòng thử lại', data?.fields);
  }
  return data;
}
