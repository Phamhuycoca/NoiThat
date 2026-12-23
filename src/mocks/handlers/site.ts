import { http } from 'msw/http';
import type { MenuItem, Site } from '../../types';
import { type Db, readDb, resetDb, updateDb } from '../db';
import { assertValid, find, isValidLink, notFound, reply, text } from './respond';

function linkTarget(db: Db, type: string, id: string): { href: string; label: string } {
  if (type === 'product') {
    const p = find(db.products, id);
    if (p.visible) return { href: `/san-pham/${p.slug}`, label: p.name };
  }
  if (type === 'category') {
    const c = find(db.categories, id);
    return { href: `/danh-muc/${c.slug}`, label: c.name };
  }
  if (type === 'page') {
    const p = find(db.pages, id);
    if (p.published) return { href: p.isHome ? '/' : `/${p.slug}`, label: p.title };
  }
  throw notFound();
}

const badMenu = (items: MenuItem[] = []) =>
  items.some((m) => !text(m.label) || !isValidLink(m.link)) && 'Mỗi mục cần có tên và link hợp lệ';

export const siteHandlers = [
  http.get('*/api/site', reply(() => readDb().site)),
  http.put('*/api/site', reply(async ({ request }) => {
    const body = (await request.json()) as Partial<Site>;
    assertValid({
      companyName: !text(body.companyName) && 'Vui lòng nhập tên công ty',
      headerMenu: badMenu(body.headerMenu),
      footerLinks: badMenu(body.footerLinks),
    });
    return updateDb((db) => {
      db.site = {
        companyName: text(body.companyName),
        logo: text(body.logo),
        phone: text(body.phone),
        address: text(body.address),
        headerMenu: body.headerMenu ?? [],
        footerLinks: body.footerLinks ?? [],
      };
      return db.site;
    });
  })),
  http.get('*/api/media', reply(() => readDb().media)),
  http.get('*/api/public/links/:type/:id', reply(({ params }) => linkTarget(readDb(), String(params.type), String(params.id)))),
  http.post('*/api/dev/reset', reply(() => void resetDb())),
];
