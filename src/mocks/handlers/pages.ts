import { http } from 'msw/http';
import { RESERVED_PAGE_SLUGS } from '../../lib/slug';
import type { Page, PageDetail, PageStatus, PageSummary, PublicPage } from '../../types';
import { type Db, readDb, updateDb } from '../db';
import { assertValid, find, HttpError, notFound, reply, resolveSlug, text } from './respond';

function statusOf(page: Page): PageStatus {
  if (!page.published) return 'draft';
  return JSON.stringify(page.draft) === JSON.stringify(page.published) ? 'published' : 'changed';
}
const detail = (page: Page): PageDetail => ({ ...page, status: statusOf(page) });
function summary(page: Page): PageSummary {
  const { draft: _draft, published: _published, ...rest } = detail(page);
  return rest;
}
function toPublic(page: Page | undefined): PublicPage {
  if (!page?.published) throw notFound();
  return { id: page.id, title: page.title, slug: page.slug, content: page.published };
}

function parseMeta(db: Db, body: { title?: unknown; slug?: unknown }, id?: string) {
  const title = text(body.title);
  const { slug, error } = resolveSlug(body.slug, title, db.pages.filter((p) => p.id !== id), 'trang', RESERVED_PAGE_SLUGS);
  assertValid({ title: !title && 'Vui lòng nhập tên trang', slug: error });
  return { title, slug };
}

const now = () => new Date().toISOString();

const actions: Record<string, (db: Db, page: Page) => Page> = {
  publish(_db, page) {
    page.published = structuredClone(page.draft);
    page.publishedAt = now();
    return page;
  },
  unpublish(_db, page) {
    if (page.isHome) throw new HttpError(409, 'HOME_PAGE', 'Không thể gỡ xuất bản trang chủ');
    page.published = null;
    page.publishedAt = null;
    return page;
  },
  home(db, page) {
    if (!page.published) throw new HttpError(409, 'NOT_PUBLISHED', 'Hãy xuất bản trang trước khi đặt làm trang chủ');
    for (const p of db.pages) p.isHome = p === page;
    return page;
  },
  duplicate(db, page) {
    const copy: Page = {
      id: crypto.randomUUID(),
      ...parseMeta(db, { title: `${page.title} (bản sao)` }),
      isHome: false,
      draft: structuredClone(page.draft),
      published: null,
      publishedAt: null,
      updatedAt: now(),
    };
    db.pages.push(copy);
    return copy;
  },
};

export const pageHandlers = [
  http.get('*/api/pages', reply(() => readDb().pages.map(summary))),
  http.get('*/api/pages/:id', reply(({ params }) => detail(find(readDb().pages, params.id)))),
  http.post('*/api/pages', reply(async ({ request }) => {
    const body = await request.json();
    return updateDb((db) => {
      const page: Page = {
        id: crypto.randomUUID(),
        ...parseMeta(db, body),
        isHome: false,
        draft: { root: { props: {} }, content: [] },
        published: null,
        publishedAt: null,
        updatedAt: now(),
      };
      db.pages.push(page);
      return detail(page);
    });
  })),
  http.patch('*/api/pages/:id', reply(async ({ request, params }) => {
    const body = await request.json();
    return updateDb((db) => {
      const page = find(db.pages, params.id);
      Object.assign(page, parseMeta(db, { title: page.title, slug: page.slug, ...body }, page.id));
      if (body.draft) page.draft = body.draft;
      page.updatedAt = now();
      return detail(page);
    });
  })),
  http.delete('*/api/pages/:id', reply(({ params }) =>
    updateDb((db) => {
      const page = find(db.pages, params.id);
      if (page.isHome) throw new HttpError(409, 'HOME_PAGE', 'Không thể xóa trang chủ');
      db.pages = db.pages.filter((p) => p !== page);
    }),
  )),
  http.post('*/api/pages/:id/:action', reply(({ params }) =>
    updateDb((db) => {
      const page = find(db.pages, params.id);
      const action = Object.hasOwn(actions, String(params.action)) ? actions[String(params.action)] : undefined;
      if (!action) throw notFound();
      return detail(action(db, page));
    }),
  )),

  http.get('*/api/public/home', reply(() => toPublic(readDb().pages.find((p) => p.isHome)))),
  http.get('*/api/public/pages/:slug', reply(({ params }) => toPublic(readDb().pages.find((p) => p.slug === params.slug)))),
];
