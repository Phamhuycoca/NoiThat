# Phần mềm quản trị website nội thất: Kế hoạch triển khai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ứng dụng demo cho phép nhân viên không biết code dựng trang web nội thất bằng kéo thả, gắn link và hiển thị sản phẩm qua API giả.

**Architecture:** Một ứng dụng Vite có hai khu vực: `/admin` (antd + Puck) và website (CSS Modules, không antd). Mọi dữ liệu đi qua `fetch` tới `/api/...`; MSW chặn và trả lời từ `localStorage`. Trình dựng, bản xem trước và website dùng chung một `puckConfig`; khối chỉ lưu id, dữ liệu được lấy lúc hiển thị.

**Tech Stack:** React 19, TypeScript, Vite 8, antd 6, `@puckeditor/core` 0.24, TanStack Query 5, React Router 8, MSW 3, Vitest 5, Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-23-quan-tri-web-noi-that-design.md`

## Global Constraints

- Máy đang chạy Node 24.14.1. Ghim `jsdom@28.1.0` vì jsdom 31 cần Node 24.15 trở lên.
- Phiên bản: `react@19.3.1`, `antd@6.7.4`, `@puckeditor/core@0.24.3`, `msw@3.0.13`, `react-router@8.5.5`, `@tanstack/react-query@5.108.9`, `vite@8.4.5`, `vitest@5.1.2`, `typescript@7.1.2`, `@testing-library/jest-dom@8.0.0`, `@playwright/test@1.66.1`.
- MSW 3: `http`, `HttpResponse` lấy từ `msw/http`; `setupWorker` từ `msw/browser`; `setupServer` từ `msw/node`; `delay` từ `msw`.
- Mọi chữ người dùng thấy là tiếng Việt, kể cả chữ có sẵn của Puck (prop `dictionary`) và antd (`locale` `vi_VN`). Giá theo VND, là số nguyên.
- Màn hình và khối chỉ lấy dữ liệu qua `src/api/`. Không file nào ngoài `src/mocks/` được import `src/mocks/`, trừ `src/main.tsx` và file test.
- Khối website (`src/site/`, `src/blocks/`) dùng CSS Modules, không import antd. Ngoại lệ: `src/blocks/fields/`.
- Dữ liệu trang không bao giờ chứa tên, giá hoặc slug của sản phẩm.
- Slug trang cấm: `admin`, `san-pham`, `danh-muc`, `api`.
- Hai lệnh kiểm tra `npm run typecheck` và `npm test` độc lập nhau: chạy song song. Playwright chạy riêng.

## Review Focus

1. Hai tab cùng mở (dựng trang ở một tab, sửa giá ở tab kia): không tab nào được ghi đè thay đổi của tab còn lại. → Task 2
2. Tên chỉ có ký hiệu ("!!!"), có chữ "Đ", hoặc trùng tên đã có: vẫn ra đường dẫn hợp lệ, không trùng. → Task 1, 3
3. URL ảnh dán vào bị hỏng: hiện khung thay thế, không vỡ bố cục. → Task 5
4. Sửa tiếp trong lúc đang lưu, hoặc lưu thất bại: phần chưa lưu không mất và vẫn được báo là chưa lưu. → Task 8
5. Xóa trắng giá khuyến mãi của sản phẩm đang giảm giá: sản phẩm trở về giá thường, không thành 0 ₫. → Task 3, 4

## Cấu trúc file

```
src/
  main.tsx, App.tsx, router.tsx      khởi động (bật MSW trước khi render), route
  types.ts                           kiểu dữ liệu dùng chung
  lib/      slug.ts  money.ts  link.ts   chỉ hàm thuần
  api/      client.ts  products.ts  categories.ts  pages.ts  site.ts   gọi HTTP + hook Query
  mocks/    db.ts  seed.ts  browser.ts  handlers/{catalog,pages,site,index}.ts
  site/     SiteLayout  SmartLink  SiteImage  ProductCard  DataState  RenderMode
            HomePage  DynamicPage  ProductPage  CategoryPage  NotFound
  blocks/   mỗi khối một file .tsx + .module.css; config.tsx
            fields/ LinkField  ImageField  ProductField  CategoryField
  admin/    AdminLayout  products/  categories/  pages/  builder/  site/
public/     mockServiceWorker.js  samples/*.svg
scripts/    generate-samples.mjs
e2e/        builder.spec.ts
```

File test đặt cạnh file nguồn (`*.test.ts[x]`).

## Bổ sung so với spec (hợp đồng API)

- `GET /api/public/links/:type/:id` → `{ href, label }`, hoặc 404 nếu đích đã xóa, sản phẩm ẩn, hay trang chưa xuất bản. Nhờ đó website không phải đọc bản nháp để tính link.
- Lọc thêm `slug` cho `/api/products` và `/api/categories`.
- `POST /api/dev/reset`: nạp lại dữ liệu mẫu, chỉ có ở API giả.

---

### Task 1: Khung dự án và các hàm thuần

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `.gitignore`, `src/main.tsx`, `src/App.tsx`, `src/types.ts`, `src/lib/{slug,money,link}.ts`, `src/test/setup.ts`
- Test: `src/lib/{slug,money,link}.test.ts`

**Interfaces, Produces:**

```ts
// src/types.ts
import type { Data } from '@puckeditor/core';
export type PuckData = Data;
export type InternalLinkType = 'product' | 'category' | 'page';
export type Link =
  | { type: InternalLinkType; id: string; newTab?: boolean }
  | { type: 'url'; url: string; newTab?: boolean };
export interface Category { id: string; name: string; slug: string; image: string; order: number }
export interface Product {
  id: string; name: string; slug: string; sku: string; categoryId: string;
  price: number; salePrice: number | null; images: string[];
  shortDescription: string; description: string; material: string; dimensions: string;
  visible: boolean; createdAt: string; updatedAt: string;
}
export type PageStatus = 'draft' | 'published' | 'changed';
export interface Page {
  id: string; title: string; slug: string; isHome: boolean;
  draft: PuckData; published: PuckData | null; publishedAt: string | null; updatedAt: string;
}
export type PageDetail = Page & { status: PageStatus };
export type PageSummary = Omit<PageDetail, 'draft' | 'published'>;
export interface PublicPage { id: string; title: string; slug: string; content: PuckData }
export interface MenuItem { label: string; link: Link }
export interface Site {
  companyName: string; logo: string; phone: string; address: string;
  headerMenu: MenuItem[]; footerLinks: MenuItem[];
}
export interface MediaItem { id: string; url: string; name: string }
export interface Paged<T> { items: T[]; total: number; page: number; pageSize: number }

// src/lib
export function slugify(name: string, fallback?: string): string;        // fallback mặc định 'muc'
export function uniqueSlug(base: string, taken: Iterable<string>): string;
export const RESERVED_PAGE_SLUGS: readonly string[];
export function isValidSlug(slug: string): boolean;                      // ^[a-z0-9]+(-[a-z0-9]+)*$
export function formatVnd(n: number): string;
export function parseVnd(text: string | undefined): number | null;
export function isSafeUrl(url: string): boolean;
```

- [ ] **Step 1:** `git init` tại `c:\NoiThat`, rồi tạo khung Vite React TS với đúng các phiên bản ở Global Constraints. Script: `dev`, `build`, `preview`, `typecheck` (`tsc --noEmit`), `test` (`vitest run`), `e2e` (`playwright test`). `.gitignore` gồm `node_modules`, `dist`, `test-results`, `playwright-report`, `.env.local`. Vitest dùng `environment: 'jsdom'`, `setupFiles: 'src/test/setup.ts'`, biến môi trường `VITE_API_URL=http://localhost`.

- [ ] **Step 2: Viết test**

```ts
// slug
expect(slugify('Sofa Góc Đà Nẵng')).toBe('sofa-goc-da-nang');
expect(slugify('  Bàn -- ăn 1m6! ')).toBe('ban-an-1m6');
expect(slugify('!!!')).toBe('muc');
expect(slugify('!!!', 'trang')).toBe('trang');
expect(uniqueSlug('sofa', ['sofa', 'sofa-2'])).toBe('sofa-3');
expect(uniqueSlug('sofa', [])).toBe('sofa');
expect(isValidSlug('sofa-goc')).toBe(true);
for (const s of ['', '-a', 'a--b', 'Sofa', 'a/b']) expect(isValidSlug(s)).toBe(false);
// money (chuẩn hóa khoảng trắng không ngắt trước khi so sánh)
expect(formatVnd(12500000).replace(/\s/g, ' ')).toBe('12.500.000 ₫');
expect(parseVnd('12.500.000 ₫')).toBe(12500000);
expect(parseVnd('')).toBeNull();
expect(parseVnd(undefined)).toBeNull();
// link
for (const u of ['https://a.vn', 'http://a.vn', 'tel:0900', 'mailto:a@b.vn', '/sofa', '/'])
  expect(isSafeUrl(u)).toBe(true);
for (const u of ['javascript:alert(1)', ' JavaScript:alert(1)', 'java\nscript:alert(1)', '//evil.vn',
  '/\\evil.vn', 'data:text/html,x', 'sofa', ''])
  expect(isSafeUrl(u)).toBe(false);
```

- [ ] **Step 3:** Chạy `npm test`. Kỳ vọng: FAIL vì chưa có module.
- [ ] **Step 4:** Viết `src/types.ts` và ba file trong `src/lib/`. `slugify`: đổi `đ/Đ` thành `d` trước, rồi `normalize('NFD')` và bỏ dấu. `isSafeUrl`: từ chối ký tự điều khiển và `\` trước khi xét tiền tố.
- [ ] **Step 5:** Chạy song song `npm test` và `npm run typecheck`. Kỳ vọng: PASS, không lỗi kiểu.
- [ ] **Step 6:** Commit cả thư mục `docs/`: `chore: khởi tạo dự án và hàm dùng chung`.

---

### Task 2: Kho dữ liệu giả và dữ liệu mẫu

**Files:**
- Create: `src/mocks/db.ts`, `src/mocks/seed.ts`, `scripts/generate-samples.mjs`, `public/samples/*.svg`
- Test: `src/mocks/db.test.ts`, `src/mocks/seed.test.ts`

**Interfaces:**
- Consumes: `src/types.ts`, `slugify`.
- Produces:

```ts
export const DB_KEY = 'noithat.db';
export const DB_VERSION = 1;
export interface Db { categories: Category[]; products: Product[]; pages: Page[]; site: Site; media: MediaItem[] }
export class StorageFullError extends Error {}
export function readDb(): Db;                       // đọc localStorage mỗi lần gọi, không giữ bản sao trong bộ nhớ
export function updateDb<T>(fn: (db: Db) => T): T;  // đọc mới nhất, sửa, ghi; fn ném lỗi thì không ghi gì
export function resetDb(): Db;
export function createSeed(): Db;                   // seed.ts, id và ngày cố định
```

- [ ] **Step 1: Viết test**

```ts
// db: beforeEach localStorage.clear()
it('nạp dữ liệu mẫu ở lần đầu', () => expect(readDb().categories).toHaveLength(6));
it.each(['{hỏng', JSON.stringify({ version: 0, data: {} }), 'null'])('nạp lại khi dữ liệu hỏng hoặc khác phiên bản', raw => {
  localStorage.setItem(DB_KEY, raw);
  expect(readDb().categories).toHaveLength(6);
});
it('thấy thay đổi do tab khác ghi và không ghi đè', () => {
  readDb();
  const other = JSON.parse(localStorage.getItem(DB_KEY)!);
  other.data.products[0].price = 999;
  localStorage.setItem(DB_KEY, JSON.stringify(other));
  updateDb(db => { db.site.phone = '0900000000'; });
  expect(readDb().products[0].price).toBe(999);
  expect(readDb().site.phone).toBe('0900000000');
});
it('bộ nhớ đầy: ném StorageFullError, dữ liệu cũ còn nguyên', /* giả Storage.prototype.setItem ném
  DOMException('', 'QuotaExceededError') */);
it('fn ném lỗi thì không ghi', /* so sánh chuỗi localStorage trước và sau */);

// seed
expect(seed.products.length).toBeGreaterThanOrEqual(30);
expect(seed.products.filter(p => p.salePrice !== null).length).toBeGreaterThanOrEqual(5);
expect(seed.pages.map(p => p.title)).toEqual(['Trang chủ', 'Giới thiệu', 'Khuyến mãi', 'Bộ sưu tập mới']);
expect(seed.pages.filter(p => p.isHome)).toHaveLength(1);
expect(seed.pages[3].published).toBeNull();
// thêm: slug không trùng trong từng loại; salePrice < price; categoryId nào cũng tồn tại;
// mọi đường dẫn ảnh /samples/... có file thật trong public/ (kiểm bằng node:fs)
```

- [ ] **Step 2:** Chạy `npm test -- src/mocks`. Kỳ vọng: FAIL.
- [ ] **Step 3:** Viết `scripts/generate-samples.mjs` (chỉ dùng Node có sẵn) sinh SVG minh họa: 3 ảnh cho mỗi danh mục (`sofa`, `ban-an`, `giuong`, `tu`, `ghe`, `trang-tri`, dạng `<slug>-1.svg`), `banner-1.svg`, `banner-2.svg`, `logo.svg`; tông ấm, nội thất vẽ bằng hình khối. Chạy và commit kết quả.
- [ ] **Step 4:** Viết `db.ts` và `seed.ts`. Danh mục: Sofa, Bàn ăn, Giường, Tủ, Ghế, Trang trí; mỗi loại 5 sản phẩm, giá 200.000 đến 45.000.000. Tên công ty hư cấu "Nội Thất Mộc An". Nội dung trang mẫu tạm là `{ root: { props: {} }, content: [] }`; Task 7 điền khối.
- [ ] **Step 5:** Chạy song song test và typecheck. Kỳ vọng: PASS. Commit `feat: kho dữ liệu giả và dữ liệu mẫu`.

---

### Task 3: API giả và lớp client

**Files:**
- Create: `src/mocks/handlers/{catalog,pages,site,index}.ts`, `src/mocks/browser.ts`, `public/mockServiceWorker.js`, `src/api/{client,products,categories,pages,site}.ts`
- Modify: `src/main.tsx`, `src/test/setup.ts`
- Test: `src/mocks/handlers/catalog.test.ts`, `src/mocks/handlers/pages.test.ts`

**Interfaces:**
- Consumes: `readDb`, `updateDb`, `resetDb`, `StorageFullError`, các hàm `src/lib`.
- Produces:

```ts
// client.ts
export class ApiError extends Error { status: number; code: string; fields?: Record<string, string> }
export function api<T>(path: string, init?: { method?: string; body?: unknown; query?: object }): Promise<T>;
// products.ts
export interface ProductQuery { categoryId?: string; q?: string; slug?: string; ids?: string[]; onSale?: boolean;
  visible?: boolean; sort?: 'newest' | 'priceAsc' | 'priceDesc' | 'name'; page?: number; pageSize?: number }
export type ProductInput = Omit<Product, 'id' | 'createdAt' | 'updatedAt'>;
export function useProducts(q: ProductQuery, opts?: { enabled?: boolean }): UseQueryResult<Paged<Product>, ApiError>;
export function useSaveProduct();     // mutate({ id?: string; input: ProductInput }) → Product
export function useDeleteProduct();   // mutate(id)
// categories.ts
export type CategoryInput = Omit<Category, 'id'>;
export function useCategories(q?: { slug?: string }): UseQueryResult<Category[], ApiError>;   // theo order
export function useSaveCategory(); export function useDeleteCategory();
// pages.ts
export function usePages(): UseQueryResult<PageSummary[], ApiError>;
export function usePage(id: string): UseQueryResult<PageDetail, ApiError>;
export function usePublicPage(slug: string | null): UseQueryResult<PublicPage, ApiError>;     // null = trang chủ
export function useCreatePage();      // mutate({ title, slug? }) → PageDetail
export function useUpdatePage();      // mutate({ id, patch: Partial<Pick<Page,'title'|'slug'|'draft'>> }) → PageDetail
export function usePageAction();      // mutate({ id, action: 'publish'|'unpublish'|'home'|'duplicate' }) → PageDetail
export function useDeletePage();
// site.ts
export function useSite(); export function useSaveSite(); export function useMedia();
export function useLinkTarget(link: Link | undefined): UseQueryResult<{ href: string; label: string }, ApiError>; // chỉ gọi cho link nội bộ
export function useResetData();
```

Mọi mutation thành công gọi `queryClient.invalidateQueries()`.

**Quy tắc trả lỗi** (mã HTTP, `code`, `message`):

| Trường hợp | Trả về |
|---|---|
| Không tìm thấy | 404 `NOT_FOUND` "Không tìm thấy dữ liệu" |
| Dữ liệu sai | 422 `VALIDATION` "Vui lòng kiểm tra lại thông tin", kèm `fields` |
| Slug trùng (`fields.slug`) | "Đường dẫn này đã được dùng" |
| Slug sai dạng hoặc bị cấm (`fields.slug`) | "Đường dẫn không hợp lệ" / "Đường dẫn này dành cho hệ thống" |
| `salePrice >= price` (`fields.salePrice`) | "Giá khuyến mãi phải nhỏ hơn giá gốc" |
| Xóa danh mục còn hàng | 409 `CATEGORY_IN_USE` "Danh mục còn 5 sản phẩm, chưa xóa được" |
| Xóa / gỡ xuất bản trang chủ | 409 `HOME_PAGE` "Không thể xóa trang chủ" / "Không thể gỡ xuất bản trang chủ" |
| Đặt trang nháp làm trang chủ | 409 `NOT_PUBLISHED` "Hãy xuất bản trang trước khi đặt làm trang chủ" |
| Bộ nhớ đầy | 507 `STORAGE_FULL` "Bộ nhớ trình duyệt đã đầy, chưa lưu được" |
| Mất kết nối (phía client) | status 0 `NETWORK` "Không kết nối được máy chủ" |

- [ ] **Step 1:** `src/test/setup.ts`: nạp jest-dom, bật `setupServer(...handlers)`, xóa `localStorage` trước mỗi test. Độ trễ 300 ms chỉ áp dụng khi `import.meta.env.MODE !== 'test'`.
- [ ] **Step 2: Viết test** qua hàm `api()`:

Danh mục và sản phẩm:
- Tạo sản phẩm không gửi slug, tên trùng tên có sẵn: slug tự thêm `-2`. Gửi slug trùng: 422 `fields.slug`.
- `salePrice` bằng `price`: 422. PUT với `salePrice: null` trên sản phẩm đang giảm giá: đọc lại ra `null`, không còn trong `onSale=true`.
- `price` âm, lẻ, hoặc thiếu; `categoryId` không tồn tại: 422 đúng trường.
- `q=goc` tìm được tên chứa "Góc"; tìm cả theo `sku`.
- `ids=c,a,b&visible=true` với `a` đang ẩn: trả đúng thứ tự `[c, b]`.
- `sort=priceAsc` xếp theo giá đang bán (`salePrice ?? price`).
- Phân trang: `page=2&pageSize=10` trả 10 mục và đúng `total`.
- Xóa danh mục còn hàng: 409, thông báo có số lượng; danh mục trống: xóa được.

Trang:
- Vòng đời trạng thái: tạo → `draft`; publish → `published`; sửa draft → `changed`, `/api/public/pages/:slug` vẫn trả nội dung cũ; publish lại → nội dung mới; unpublish → `draft`, public 404, draft giữ nguyên.
- Đổi slug trang đã xuất bản: slug mới dùng được ngay, slug cũ 404.
- Bốn slug cấm đều bị 422. Tạo trang tên "Admin" không gửi slug: tự ra `admin-2`.
- `home`: trang nháp 409; trang đã xuất bản thành công và chỉ còn đúng một `isHome`. Xóa hoặc gỡ trang chủ: 409.
- `duplicate`: tên thêm " (bản sao)", slug mới, `draft` giống bản gốc, `published` null, `isHome` false.
- `/api/public/links`: sản phẩm → `/san-pham/<slug>`, danh mục → `/danh-muc/<slug>`, trang → `/<slug>`, trang chủ → `/`; sản phẩm ẩn, trang nháp, id lạ → 404.
- Lưu site có menu chứa `javascript:`: 422.
- Bộ nhớ đầy khi PATCH draft: `ApiError` 507.

- [ ] **Step 3:** Chạy test. Kỳ vọng: FAIL.
- [ ] **Step 4:** Viết handler (đường dẫn dạng `*/api/...` để chạy với mọi `VITE_API_URL`). `status` là `changed` khi `JSON.stringify(draft) !== JSON.stringify(published)`. PUT cho sản phẩm, danh mục, site; PATCH cho trang.
- [ ] **Step 5:** Viết `src/api/`. Tạo worker bằng `npx msw init public --save`. Trong `main.tsx`: nếu `VITE_USE_MOCK !== 'false'` thì import động `mocks/browser`, `await worker.start({ onUnhandledRequest: 'bypass' })` rồi mới render. Không dùng plugin `msw/vite`, vì spec cần API giả ở cả bản build.
- [ ] **Step 6:** Chạy song song test và typecheck. Kỳ vọng: PASS. Commit `feat: API giả và lớp gọi API`.

---

### Task 4: Khung quản trị, sản phẩm, danh mục

**Files:**
- Create: `src/router.tsx`, `src/admin/AdminLayout.tsx`, `src/admin/products/{ProductsPage,ProductForm}.tsx`, `src/admin/categories/CategoriesPage.tsx`, `src/admin/SlugInput.tsx`, `src/admin/ImagePicker.tsx`, `src/admin/showError.ts`
- Modify: `src/App.tsx`
- Test: `src/admin/products/ProductForm.test.tsx`, `src/admin/categories/CategoriesPage.test.tsx`

**Interfaces:**
- Consumes: hook ở Task 3, `slugify`, `formatVnd`, `parseVnd`.
- Produces: `<ImagePicker value?: string onChange(url: string) />` (chọn từ `useMedia()` hoặc dán URL, có xem trước); `<SlugInput source: string value onChange />` (tự sinh theo `source` tới khi người dùng tự sửa; khi sửa bản ghi cũ thì không tự đổi); `applyApiError(form, error)` đưa `fields` vào form antd, phần còn lại hiện bằng `message.error`; `renderApp(path: string)` trong `src/test/renderApp.tsx` để test theo route.

- [ ] **Step 1: Viết test**
  - Nhập tên "Sofa Góc", ô đường dẫn tự thành `sofa-goc`; sửa tay rồi đổi tên thì đường dẫn giữ nguyên.
  - Mở sản phẩm đang giảm giá, xóa trắng giá khuyến mãi, lưu: API nhận `salePrice: null`.
  - Dán "12.500.000" vào ô giá: lưu thành `12500000`.
  - Lỗi 422 slug hiện dưới đúng ô, form không đóng, dữ liệu đã nhập còn nguyên.
  - Xóa danh mục còn hàng: hiện "Danh mục còn 5 sản phẩm, chưa xóa được".
- [ ] **Step 2:** Chạy test. Kỳ vọng: FAIL.
- [ ] **Step 3:** Viết router bằng `createBrowserRouter` (`RouterProvider` từ `react-router/dom`), khu admin tải bằng `lazy`. `AdminLayout`: menu Trang, Sản phẩm, Danh mục, Thông tin website; link "Xem website"; nút "Khôi phục dữ liệu mẫu" có hộp xác nhận nêu rõ mọi thay đổi sẽ mất, chỉ hiện khi dùng API giả. `/admin` chuyển tới `/admin/pages`.
- [ ] **Step 4:** Viết màn hình sản phẩm (bảng: ảnh, tên, SKU, danh mục, giá, hiển thị; ô tìm, lọc danh mục, phân trang; form trong Drawer) và danh mục (bảng, form trong Modal, trường `order`). Xóa luôn hỏi xác nhận.
- [ ] **Step 5:** Chạy song song test và typecheck. Kỳ vọng: PASS. Commit `feat: quản lý sản phẩm và danh mục`.

---

### Task 5: Khung website và các trang cố định

**Files:**
- Create: `src/site/{SiteLayout,SmartLink,SiteImage,ProductCard,DataState,RenderMode,ProductPage,CategoryPage,NotFound}.tsx` kèm `.module.css`, `src/site/theme.css`
- Modify: `src/router.tsx`
- Test: `src/site/SmartLink.test.tsx`, `src/site/ProductPage.test.tsx`, `src/site/DataState.test.tsx`

**Interfaces, Produces:**

```ts
export type RenderMode = 'live' | 'preview' | 'edit';
export const RenderModeProvider: React.Provider<RenderMode>; export function useRenderMode(): RenderMode; // mặc định 'live'
export function SmartLink(p: { link?: Link; className?: string; children: ReactNode }): JSX.Element;
export function SiteImage(p: { src?: string; alt: string; className?: string }): JSX.Element;
export function ProductCard(p: { product: Product }): JSX.Element;
export function ProductList(p: { products: Product[]; columns: 2 | 3 | 4 }): JSX.Element;
export function DataState<T>(p: { query: UseQueryResult<T, ApiError>; isEmpty: (d: T) => boolean;
  emptyText: string; children: (d: T) => ReactNode }): JSX.Element;
```

- [ ] **Step 1: Viết test**
  - `SmartLink`: sản phẩm ra `<a href="/san-pham/...">`; đích hỏng ở `live` ra `<span>`, không có thẻ `a`; ở `edit` có thêm chữ "Link hỏng: đích đã bị xóa hoặc chưa xuất bản"; ở `edit` bấm link không chuyển trang; URL không an toàn ra `<span>`; `newTab` có `target="_blank"` và `rel="noopener noreferrer"`; không có link thì hiện chữ thường, không cảnh báo.
  - `SiteImage`: bắn sự kiện `error` thì hiện khung `role="img"` có `aria-label` bằng `alt`; `src` rỗng cũng vậy; đổi `src` thì thử tải lại.
  - `DataState`: đang tải có `role="status"`; trống hiện `emptyText`; lỗi hiện nút "Thử lại", bấm thì gọi lại và hiện dữ liệu.
  - `ProductPage`: hiện giá giảm kèm giá gốc gạch ngang; nút gọi có `href="tel:0901234567"` khi `site.phone` là "0901 234 567"; sản phẩm ẩn hoặc slug lạ hiện "Không tìm thấy trang".
- [ ] **Step 2:** Chạy test. Kỳ vọng: FAIL.
- [ ] **Step 3:** Viết các component. Link nội bộ dùng `Link` của router, URL ngoài dùng `<a>`. `SiteLayout` lấy tên, logo, menu, chân trang từ `useSite()`; trên điện thoại menu thu vào nút. `ProductList`: tablet tối đa 2 cột, điện thoại 1 cột khi `columns` là 2, còn lại 2 cột. Giao diện sáng, ấm, nhiều khoảng trắng, ảnh lớn; biến màu và chữ nằm ở `theme.css`, gắn trong phạm vi class `.site`.
- [ ] **Step 4:** Chạy song song test và typecheck. Kỳ vọng: PASS. Commit `feat: khung website và trang sản phẩm, danh mục`.

---

### Task 6: Ô nhập tùy biến cho trình dựng

**Files:**
- Create: `src/blocks/fields/{LinkField,ImageField,ProductField,CategoryField}.tsx`, `src/blocks/fields/index.ts`
- Test: `src/blocks/fields/LinkField.test.tsx`, `src/blocks/fields/ProductField.test.tsx`

**Interfaces:**
- Consumes: `ImagePicker`, `isSafeUrl`, `useProducts`, `useCategories`, `usePages`, `useLinkTarget`.
- Produces: component thường `LinkInput`, `ProductInput`, `CategoryInput` (props `value`, `onChange`; hai cái sau có `multiple?: boolean`), và hàm tạo trường Puck:

```ts
export function linkField(label: string): CustomField<Link | undefined>;
export function imageField(label: string): CustomField<string>;
export function productField(label: string): CustomField<string>;          // id
export function productsField(label: string): CustomField<string[]>;       // id, giữ thứ tự chọn
export function categoryField(label: string): CustomField<string>;
export function categoriesField(label: string): CustomField<string[]>;
```

- [ ] **Step 1: Viết test**
  - `LinkInput`: chọn loại "Sản phẩm", chọn một sản phẩm → `onChange({ type: 'product', id })`; chọn "Đường dẫn khác", nhập `javascript:alert(1)` → hiện "Đường dẫn không hợp lệ" và không gọi `onChange`; nhập `/lien-he` → `onChange({ type: 'url', url: '/lien-he' })`; "Không có link" → `undefined`; đổi loại thì xóa đích cũ.
  - Link tới trang chưa xuất bản: hiện cảnh báo trong ô nhập.
  - `ProductInput multiple`: chọn C rồi A → `[C, A]`; id đã bị xóa hiện "Sản phẩm đã xóa" và gỡ ra được.
- [ ] **Step 2:** Chạy test. Kỳ vọng: FAIL.
- [ ] **Step 3:** Viết các ô nhập bằng antd `Select` có tìm kiếm qua API (`q`, trễ 250 ms). Danh sách trang ghi rõ trang nào là "Nháp". Hàm tạo trường trả `{ type: 'custom', label, render }`, bọc trong `FieldLabel` của Puck.
- [ ] **Step 4:** Chạy song song test và typecheck. Kỳ vọng: PASS. Commit `feat: ô chọn link, ảnh, sản phẩm cho trình dựng`.

---

### Task 7: Mười khối và cấu hình Puck

**Files:**
- Create: `src/blocks/{Banner,ProductGrid,FeaturedProduct,CategoryGrid,ImageText,RichTextBlock,Gallery,ButtonBlock,Columns,Spacer}.tsx` kèm `.module.css`, `src/blocks/config.tsx`, `src/site/{HomePage,DynamicPage}.tsx`
- Modify: `src/mocks/seed.ts`, `src/router.tsx`
- Test: `src/blocks/blocks.test.tsx`, `src/blocks/config.test.ts`

**Interfaces:**
- Consumes: các trường ở Task 6; `SmartLink`, `SiteImage`, `ProductList`, `DataState`; `usePublicPage`.
- Produces: `export const puckConfig: Config` và `export const EMPTY_PAGE: PuckData`. Tên và thuộc tính khối là định dạng lưu trữ, không đổi về sau:

| Khóa | Nhãn | Thuộc tính |
|---|---|---|
| `Banner` | Banner | `image`, `title`, `description`, `buttonLabel`, `buttonLink`, `align: 'left'\|'center'` |
| `ProductGrid` | Lưới sản phẩm | `title`, `source: 'category'\|'manual'\|'newest'\|'sale'`, `categoryId`, `productIds`, `limit` (1–24), `columns` (2–4) |
| `FeaturedProduct` | Sản phẩm nổi bật | `productId`, `imageSide: 'left'\|'right'` |
| `CategoryGrid` | Lưới danh mục | `categoryIds` (rỗng = tất cả), `columns` (2–4) |
| `ImageText` | Ảnh và chữ | `image`, `imageSide`, `title`, `text`, `buttonLabel`, `buttonLink` |
| `RichText` | Đoạn văn | `content` (trường `richtext` của Puck) |
| `Gallery` | Bộ ảnh | `images: { image, alt, link? }[]`, `columns` (2–4) |
| `Button` | Nút | `label`, `link`, `variant: 'primary'\|'outline'` |
| `Columns` | Cột | `count` (2–4), `col1`…`col4` (trường `slot`) |
| `Spacer` | Khoảng cách | `size: 'small'\|'medium'\|'large'` = 24 / 48 / 96 px |

- [ ] **Step 1: Viết test**, dựng bằng `<Render config={puckConfig} data={...} />`:
  - `ProductGrid` nguồn `manual`: đúng thứ tự đã chọn, bỏ sản phẩm ẩn; `sale`: chỉ hàng giảm giá; `category` với `limit: 3`: đúng 3 thẻ; nguồn `manual` chưa chọn gì: "Chưa có sản phẩm" và không gọi API.
  - `limit` lưu trong dữ liệu là 999 hoặc bị xóa trống: gọi API với 24 hoặc giá trị mặc định 8.
  - API sản phẩm trả 500: khối hiện "Thử lại", khối Banner cùng trang vẫn hiển thị.
  - Đổi giá sản phẩm qua API rồi dựng lại cùng dữ liệu trang: hiện giá mới.
  - `FeaturedProduct` trỏ sản phẩm đã xóa: website không hiện gì, chế độ `edit` hiện "Sản phẩm không còn".
  - `Columns` `count: 2`: hiện `col1`, `col2`, không hiện `col3`.
  - `resolveFields` của `ProductGrid`: `categoryId` chỉ có khi nguồn là `category`, `productIds` chỉ khi `manual`.
  - Cấu hình có đúng 10 khối, khối nào cũng có `label` tiếng Việt và `defaultProps`. Mọi khối trong dữ liệu mẫu có `type` thuộc cấu hình và `id` không trùng trong trang.
- [ ] **Step 2:** Chạy test. Kỳ vọng: FAIL.
- [ ] **Step 3:** Viết khối và `config.tsx`. Nhóm khối: "Nội dung", "Sản phẩm", "Bố cục". `root.fields` là `{}` vì tên trang được sửa ở nơi khác. Khối có `buttonLabel` rỗng thì không hiện nút. Khối không tự lấy dữ liệu qua `resolveData`; dữ liệu lấy bằng hook lúc hiển thị, để giá không bị lưu vào trang.
- [ ] **Step 4:** Viết `HomePage`, `DynamicPage` (đặt `document.title`; 404 hiện `NotFound`; lỗi khác hiện nút thử lại) và điền nội dung thật cho 4 trang mẫu; cả 10 khối xuất hiện ít nhất một lần.
- [ ] **Step 5:** Chạy song song test và typecheck. Kỳ vọng: PASS. Commit `feat: mười khối dựng trang`.

---

### Task 8: Danh sách trang, trình dựng, xem trước

**Files:**
- Create: `src/admin/pages/{PagesPage,PageSettingsModal,StatusTag}.tsx`, `src/admin/builder/{BuilderPage,BuilderHeader,useDraft,dictionary}.ts[x]`, `src/admin/PreviewPage.tsx`
- Modify: `src/router.tsx`
- Test: `src/admin/pages/PagesPage.test.tsx`, `src/admin/builder/useDraft.test.tsx`

**Interfaces:**
- Consumes: `puckConfig`, `RenderModeProvider`, hook trang.
- Produces:

```ts
export function useDraft(page: PageDetail): {
  dirty: boolean; saving: boolean;
  change(data: PuckData): void;        // gọi khi người dùng sửa
  save(): Promise<boolean>;            // false nếu lỗi, đã hiện thông báo
  publish(): Promise<boolean>;         // lưu nháp trước, chỉ xuất bản khi lưu thành công
};
```

- [ ] **Step 1: Viết test**
  - `useDraft`: sửa → `dirty`; lưu xong → hết `dirty`; **sửa tiếp trong lúc đang lưu → lưu xong vẫn `dirty`**, lần lưu sau gửi nội dung mới nhất; lưu lỗi 507 hoặc 404 (trang vừa bị xóa ở tab khác) → `false`, vẫn `dirty`; `publish` khi lưu lỗi → không gọi API xuất bản; gọi `save` hai lần liên tiếp → không gửi song song.
  - `PagesPage`: nhãn đúng ba trạng thái "Nháp", "Đã xuất bản", "Có thay đổi chưa xuất bản"; trang chủ có nhãn "Trang chủ", các mục Xóa và Gỡ xuất bản bị khóa; trang nháp thì "Đặt làm trang chủ" bị khóa; tạo trang xong chuyển thẳng vào trình dựng.
- [ ] **Step 2:** Chạy test. Kỳ vọng: FAIL.
- [ ] **Step 3:** Viết `PagesPage` và `PageSettingsModal` (tên, đường dẫn; ghi chú "Có hiệu lực ngay" với trang đã xuất bản).
- [ ] **Step 4:** Viết `BuilderPage`: bọc `<Puck>` trong `RenderModeProvider value="edit"`, `data` là bản nháp lúc mở và không đổi khi query tải lại. `viewports`: 1280 "Máy tính", 768 "Tablet", 390 "Điện thoại". `overrides.headerActions` là `BuilderHeader`: quay lại, nhãn trạng thái, "Cài đặt trang", "Xem trước", "Lưu nháp", "Xuất bản"; nút của Puck bị thay hẳn. `dictionary.ts` dịch mọi khóa trong `defaultDictionary` của Puck.
  - Đánh dấu đã sửa qua `onAction`, bỏ qua `setUi`, `registerZone`, `unregisterZone`; nội dung lấy từ `onChange`. Mở trang rồi thoát ngay không được hỏi.
  - Khi `dirty`: `useBlocker` hỏi "Bạn có thay đổi chưa lưu. Rời trang?" và `beforeunload` chặn đóng tab.
  - "Xem trước" lưu nháp rồi mở `/admin/preview/:id` ở tab mới. Mở tab trống ngay trong sự kiện bấm rồi mới đặt địa chỉ, để trình duyệt không chặn; lưu lỗi thì đóng tab đó.
- [ ] **Step 5:** Viết `PreviewPage`: dùng `SiteLayout`, `RenderModeProvider value="preview"`, thanh trên cùng ghi "Bản nháp".
- [ ] **Step 6:** Chạy song song test và typecheck. Kỳ vọng: PASS. Mở `npm run dev` kiểm bằng mắt: kéo khối, đổi khung xem, CSS khối hiện đúng trong khung xem, danh sách chọn của antd không bị Puck che.
- [ ] **Step 7:** Commit `feat: quản lý trang và trình dựng kéo thả`.

---

### Task 9: Thông tin website và menu

**Files:**
- Create: `src/admin/site/{SitePage,MenuEditor}.tsx`
- Modify: `src/router.tsx`
- Test: `src/admin/site/SitePage.test.tsx`

**Interfaces:** Consumes `useSite`, `useSaveSite`, `LinkInput`, `ImagePicker`. Produces `<MenuEditor value: MenuItem[] onChange />`.

- [ ] **Step 1: Viết test:** thêm mục menu có link tới trang → lưu → `SiteLayout` hiện mục mới; mục thiếu tên hoặc thiếu link → báo lỗi ở đúng dòng, không gọi API; nút lên/xuống đổi thứ tự; để trống tên công ty → "Vui lòng nhập tên công ty".
- [ ] **Step 2:** Chạy test. Kỳ vọng: FAIL.
- [ ] **Step 3:** Viết màn hình: một form gồm thông tin công ty, menu đầu trang, link chân trang.
- [ ] **Step 4:** Chạy song song test và typecheck. Kỳ vọng: PASS. Commit `feat: thông tin website và menu`.

---

### Task 10: Luồng đầu cuối và hướng dẫn

**Files:**
- Create: `playwright.config.ts`, `e2e/builder.spec.ts`, `README.md`

**Interfaces:** Consumes toàn bộ ứng dụng. Trong Puck, khối ở thanh bên có `data-testid="drawer-item:<Khóa>"`; vùng thả gốc có `data-testid` bắt đầu bằng `dropzone:` và nằm trong iframe.

- [ ] **Step 1:** Cấu hình Playwright: Chromium, `webServer` chạy `npm run build && npm run preview` (kiểm luôn API giả ở bản build), `baseURL` `http://localhost:4173`, `trace: 'retain-on-failure'`. Cài trình duyệt: `npx playwright install chromium`.
- [ ] **Step 2: Viết ba test độc lập** để chạy song song:
  1. **Luồng chính** theo 5 bước ở mục 12 của spec: tạo trang; kéo `Banner` và `ProductGrid` bằng chuột (`page.mouse`, nhiều bước di chuyển); gắn link sản phẩm vào nút banner; lưu nháp, `/<slug>` vẫn "Không tìm thấy trang"; xuất bản, trang hiện, bấm nút tới đúng sản phẩm; đổi giá và slug sản phẩm, trang hiện giá mới và link tới slug mới mà không xuất bản lại; tải lại, dữ liệu còn nguyên.
  2. **Rời trang:** mở trình dựng rồi thoát ngay, không bị hỏi; sửa rồi thoát, bị hỏi; chọn ở lại, nội dung còn.
  3. **Màn hình nhỏ:** trang chủ ở bề rộng 390 px không có thanh cuộn ngang (`scrollWidth <= clientWidth`), menu mở được; không có lỗi trong console.
- [ ] **Step 3:** Chạy `npm run e2e`. Kỳ vọng: 3 passed. Nếu hỏng, sửa mã nguồn; không nới điều kiện test.
- [ ] **Step 4:** Viết `README.md` tiếng Việt: cài và chạy, các script, dữ liệu nằm trong trình duyệt nào thì chỉ thấy ở trình duyệt đó, cách khôi phục dữ liệu mẫu, cách nối API thật (`VITE_USE_MOCK=false`, `VITE_API_URL`, danh sách endpoint và bảng lỗi), cách thêm một khối mới, cách thay ảnh mẫu.
- [ ] **Step 5:** Chạy song song `npm test`, `npm run typecheck`; sau đó `npm run e2e`. Kỳ vọng: tất cả PASS. Commit `test: luồng đầu cuối và hướng dẫn sử dụng`.
