# Quản trị website nội thất (bản demo)

Dựng trang web bằng kéo thả, gắn link sản phẩm, và quản lý sản phẩm, danh mục, menu. Giao diện viết bằng React, antd, Vite và [Puck](https://puckeditor.com). API là API giả chạy ngay trong trình duyệt, nên không cần máy chủ hay cơ sở dữ liệu.

## Chạy thử

Cần Node.js 24 (từ 24.14).

```bash
npm install
npm run dev
```

Mở địa chỉ hiện ra trong terminal, thường là http://localhost:5173:

- `/` là website cho khách.
- `/admin` là khu quản trị.

## Cách dùng

1. **Trang** → **Tạo trang**, hoặc bấm **Dựng trang** ở một trang có sẵn.
2. Kéo khối từ bên trái vào giữa. Bấm vào khối để sửa thuộc tính ở bên phải.
3. **Lưu nháp** để cất lại, **Xem trước** để xem bản nháp, **Xuất bản** để khách thấy.

Khối sản phẩm chỉ lưu mã sản phẩm. Khi bạn đổi tên, giá hoặc đường dẫn sản phẩm, mọi trang đang dùng nó tự cập nhật, không cần xuất bản lại.

## Dữ liệu nằm ở đâu

Dữ liệu nằm trong `localStorage` của trình duyệt đang mở. Vì vậy:

- Máy khác, trình duyệt khác hoặc cửa sổ ẩn danh sẽ không thấy những gì bạn đã sửa.
- Xóa dữ liệu trình duyệt là mất hết.
- Nút **Khôi phục dữ liệu mẫu** trong khu quản trị đưa mọi thứ về ban đầu.
- Chưa có đăng nhập: ai mở được địa chỉ đều vào được khu quản trị.

## Các lệnh

| Lệnh | Việc |
|---|---|
| `npm run dev` | Chạy khi phát triển |
| `npm run build` | Tạo bản chạy thật vào `dist/` |
| `npm run preview` | Mở thử bản trong `dist/` |
| `npm run typecheck` | Kiểm tra kiểu TypeScript |
| `npm test` | Kiểm thử từng phần |
| `npm run e2e` | Kiểm thử toàn luồng trên Microsoft Edge |

Máy không có Edge thì đặt biến `E2E_CHANNEL=chrome` trước khi chạy `npm run e2e`.

Khi đưa `dist/` lên máy chủ web, cần cấu hình trả `index.html` cho mọi đường dẫn, và dùng HTTPS (API giả chỉ chạy trên HTTPS hoặc `localhost`).

## Nối API thật

Tạo file `.env.local` rồi chạy lại:

```
VITE_USE_MOCK=false
VITE_API_URL=https://api.example.com
```

Máy chủ cần có các API sau, dữ liệu theo kiểu khai báo trong [src/types.ts](src/types.ts). Phần API giả trong [src/mocks/handlers](src/mocks/handlers) là bản mẫu về cách xử lý.

| API | Ghi chú |
|---|---|
| `GET /api/products` | Lọc: `categoryId`, `q`, `slug`, `ids`, `onSale`, `visible`, `sort` (`newest`, `priceAsc`, `priceDesc`, `name`), `page`, `pageSize`. Có `ids` thì giữ đúng thứ tự đó. Trả `{ items, total, page, pageSize }`. |
| `GET`, `PUT`, `DELETE /api/products/:id`, `POST /api/products` | `slug` trống thì máy chủ tự sinh |
| `GET /api/categories` | Lọc: `slug`. Xếp theo `order`. |
| `GET`, `PUT`, `DELETE /api/categories/:id`, `POST /api/categories` | |
| `GET`, `POST /api/pages` | Danh sách không kèm nội dung trang |
| `GET`, `PATCH`, `DELETE /api/pages/:id` | `PATCH` nhận `title`, `slug`, `draft` |
| `POST /api/pages/:id/publish`, `/unpublish`, `/home`, `/duplicate` | |
| `GET /api/public/home`, `GET /api/public/pages/:slug` | Chỉ trả bản đã xuất bản |
| `GET /api/public/links/:type/:id` | `type` là `product`, `category` hoặc `page`. Trả `{ href, label }`, hoặc 404 khi đích không còn, bị ẩn hay chưa xuất bản. |
| `GET`, `PUT /api/site`, `GET /api/media` | |

Lỗi trả về dạng `{ code, message, fields? }`. `message` là tiếng Việt và được hiện thẳng cho người dùng; `fields` gắn lỗi vào từng ô của form.

| Mã HTTP | `code` | Khi nào |
|---|---|---|
| 404 | `NOT_FOUND` | Không tìm thấy |
| 422 | `VALIDATION` | Dữ liệu sai, kèm `fields` |
| 409 | `CATEGORY_IN_USE` | Xóa danh mục còn sản phẩm |
| 409 | `HOME_PAGE` | Xóa hoặc gỡ trang chủ |
| 409 | `NOT_PUBLISHED` | Đặt trang nháp làm trang chủ |

Trước khi dùng thật, máy chủ phải có đăng nhập và phân quyền cho các API quản trị. Bản demo này chưa có.

## Thêm một khối mới

1. Tạo file trong [src/blocks](src/blocks), xuất ra một `ComponentConfig` gồm `label`, `fields`, `defaultProps` và `render`. `Spacer.tsx` là ví dụ ngắn nhất.
2. Khai báo khối trong [src/blocks/config.tsx](src/blocks/config.tsx), ở cả `components` và một nhóm trong `categories`.
3. Các ô chọn link, ảnh, sản phẩm, danh mục có sẵn trong [src/blocks/fields](src/blocks/fields).

Tên khối và tên thuộc tính được lưu trong nội dung trang. Đổi tên chúng sẽ làm hỏng các trang đã lưu.

## Thay ảnh mẫu

Ảnh mẫu là hình minh họa SVG tự vẽ trong `public/samples`, sinh bằng `node scripts/generate-samples.mjs`. Chép ảnh thật vào thư mục `public`, ví dụ `public/anh/sofa.jpg`, rồi nhập `/anh/sofa.jpg` vào ô ảnh. Muốn ảnh hiện trong thư viện thì thêm vào danh sách `media` ở [src/mocks/seed.ts](src/mocks/seed.ts), sau đó khôi phục dữ liệu mẫu.
