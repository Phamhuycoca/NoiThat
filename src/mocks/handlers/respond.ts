import { delay } from 'msw';
import { HttpResponse } from 'msw/http';
import { isSafeUrl } from '../../lib/link';
import { isValidSlug, slugify, uniqueSlug } from '../../lib/slug';
import type { Link } from '../../types';
import { StorageFullError } from '../db';

/** Lỗi có chủ đích của API; ném ra trong updateDb thì không có gì được ghi. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields?: Record<string, string>,
  ) {
    super(message);
  }
}

export const notFound = () => new HttpError(404, 'NOT_FOUND', 'Không tìm thấy dữ liệu');

export function assertValid(fields: Record<string, string | undefined | false>) {
  const errors = Object.fromEntries(Object.entries(fields).filter(([, v]) => v)) as Record<string, string>;
  if (Object.keys(errors).length) {
    throw new HttpError(422, 'VALIDATION', 'Vui lòng kiểm tra lại thông tin', errors);
  }
}

export function find<T extends { id: string }>(list: T[], id: unknown): T {
  const item = list.find((x) => x.id === id);
  if (!item) throw notFound();
  return item;
}

interface Context {
  request: Request;
  params: Record<string, string | readonly string[] | undefined>;
}

/** Bọc một handler: thêm độ trễ giả và đổi lỗi thành câu trả lời JSON. */
export function reply(fn: (ctx: Context) => unknown) {
  return async (ctx: Context) => {
    if (import.meta.env.MODE !== 'test') await delay(300);
    try {
      const result = await fn(ctx);
      return result === undefined ? new HttpResponse(null, { status: 204 }) : HttpResponse.json(result as object);
    } catch (e) {
      const error =
        e instanceof StorageFullError
          ? new HttpError(507, 'STORAGE_FULL', 'Bộ nhớ trình duyệt đã đầy, chưa lưu được')
          : e;
      if (!(error instanceof HttpError)) throw e;
      const { status, code, message, fields } = error;
      return HttpResponse.json({ code, message, fields }, { status });
    }
  };
}

export const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

/** Slug để trống thì tự sinh từ tên; người dùng nhập thì phải hợp lệ và chưa ai dùng. */
export function resolveSlug(
  input: unknown,
  name: string,
  others: { slug: string }[],
  fallback: string,
  reserved: readonly string[] = [],
): { slug: string; error?: string } {
  const taken = others.map((x) => x.slug);
  const slug = text(input);
  if (!slug) return { slug: uniqueSlug(slugify(name, fallback), [...taken, ...reserved]) };
  if (!isValidSlug(slug)) return { slug, error: 'Đường dẫn không hợp lệ' };
  if (reserved.includes(slug)) return { slug, error: 'Đường dẫn này dành cho hệ thống' };
  if (taken.includes(slug)) return { slug, error: 'Đường dẫn này đã được dùng' };
  return { slug };
}

export function isValidLink(link: Link | undefined): boolean {
  if (!link) return false;
  if (link.type === 'url') return isSafeUrl(link.url);
  return ['product', 'category', 'page'].includes(link.type) && !!link.id;
}
