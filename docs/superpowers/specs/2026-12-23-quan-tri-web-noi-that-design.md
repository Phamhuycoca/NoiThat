# Thiết kế: Phần mềm quản trị website nội thất (bản demo, API giả)

Ngày: 2026-12-23. Trạng thái: đã duyệt.

Quy ước: **[Người dùng chọn]** là điều người dùng đã nói rõ. **[Đề xuất]** là lựa chọn của người thiết kế, có thể sửa.

## 1. Mục đích

Phần mềm quản trị website nội thất, trong đó trang web được dựng bằng kéo thả, gắn được link sản phẩm và đường dẫn, và nội dung hiển thị động qua API. **[Người dùng chọn]**

[Đề xuất, người dùng chưa xác nhận] Người dùng là nhân viên nội dung/marketing của một công ty nội thất, không biết code. Họ tự tạo và sửa trang mà không phải chờ lập trình viên.

## 2. Mục tiêu

1. Tạo, sửa, xem trước, xuất bản trang bằng kéo thả.
2. Gắn link tới sản phẩm, danh mục, trang nội bộ hoặc URL ngoài.
3. Khối sản phẩm lấy dữ liệu qua API: sửa giá hoặc tên sản phẩm thì mọi trang đang dùng nó đổi theo.
4. Chạy được ngay với dữ liệu giả, không cần máy chủ hay cơ sở dữ liệu.
5. Khi có API thật, thay phần giả mà không phải viết lại màn hình hay khối.

## 3. Không làm ở bản này

- Máy chủ, cơ sở dữ liệu thật, SEO, đưa lên mạng để khách dùng.
- Đăng nhập, phân quyền, nhiều website, nhiều ngôn ngữ.
- Giỏ hàng, đặt hàng, thanh toán, form liên hệ.
- Tải ảnh từ máy lên. Ảnh lấy từ thư viện ảnh mẫu hoặc dán URL.
- Khối cho phép người dùng tự khai báo URL API bất kỳ. "Động" nghĩa là lấy từ API sản phẩm/danh mục của phần mềm.

**Sẽ là thất bại nếu:** người không biết code phải sửa JSON hoặc CSS mới dựng được trang; trang đã xuất bản lưu cứng giá/tên sản phẩm; hoặc màn hình truy cập thẳng dữ liệu giả, bỏ qua API.

## 4. Ràng buộc

- React, antd, Vite. **[Người dùng chọn]**
- Trình dựng trang là Puck (`@puckeditor/core`), thay cho Designable. **[Người dùng chọn]**
- React 19, antd 6, TypeScript. [Đề xuất]
- Giao diện tiếng Việt, giá theo VND. [Đề xuất]
- Dữ liệu chỉ nằm trong trình duyệt đang mở; máy khác không thấy. Người dùng đã được báo và chấp nhận khi chọn cách này.

## 5. Các cách đã cân nhắc

| Cách | Được | Mất |
|---|---|---|
| **1. Chỉ giao diện, API giả trong trình duyệt (đã chọn)** | Nhanh nhất, không cần máy chủ, hợp để demo | Chưa xuất bản thật được, phải làm máy chủ sau |
| 2. API Node + cơ sở dữ liệu + website Next.js | Xuất bản thật, tốt cho Google | Nhiều phần hơn |
| 3. Gộp vào một ứng dụng Next.js | Ít phần phải triển khai | Bỏ Vite, quản trị dính với website |

Người dùng chọn cách 1 sau khi được khuyên cách 2; không nêu lý do.

Thư viện dựng trang đã cân nhắc: Designable (gốc ngừng cập nhật từ 2022, thiên về form), Craft.js (phải tự làm phần lớn giao diện), GrapesJS (khó dùng khối React), Builder.io/Plasmic (gắn với dịch vụ ngoài).

## 6. Các màn hình

Một ứng dụng Vite, hai khu vực:

| Đường dẫn | Nội dung |
|---|---|
| `/admin/pages` | Danh sách trang: tên, đường dẫn, trạng thái, ngày sửa; tạo, nhân bản, gỡ xuất bản, xóa, đặt làm trang chủ |
| `/admin/pages/:id/edit` | Trình dựng Puck, toàn màn hình |
| `/admin/products` | Bảng sản phẩm: tìm, lọc theo danh mục, thêm, sửa, xóa |
| `/admin/categories` | Danh mục một cấp: thêm, sửa, xóa |
| `/admin/site` | Tên công ty, logo, điện thoại, địa chỉ, menu đầu trang, link chân trang |
| `/admin/preview/:id` | Xem bản nháp, có thanh báo "Bản nháp" |
| `/` | Trang chủ đã xuất bản |
| `/:slug` | Trang đã xuất bản |
| `/san-pham/:slug` | Chi tiết sản phẩm, bố cục cố định, có nút gọi điện |
| `/danh-muc/:slug` | Danh sách sản phẩm của danh mục, bố cục cố định |

`/admin` chuyển tới `/admin/pages`. Menu quản trị có nút "Khôi phục dữ liệu mẫu", có hỏi xác nhận.

```
┌ Trang chủ ▾  [Nháp]     Máy tính|Tablet|ĐT   [Xem trước][Lưu nháp][Xuất bản] ┐
├──────────┬──────────────────────────────────────┬────────────────────────────┤
│ Banner   │  ┌────────────────────────────────┐  │ Lưới sản phẩm              │
│ Lưới SP  │  │  BANNER: Bộ sưu tập mùa đông   │  │ Nguồn:  (•) Theo danh mục  │
│ Danh mục │  └────────────────────────────────┘  │         ( ) Tự chọn        │
│ Ảnh+chữ  │  [SP1]   [SP2]   [SP3]   [SP4]       │ Danh mục: Sofa ▾           │
│ ...      │                                      │ Số lượng: 4   Cột: 4       │
└──────────┴──────────────────────────────────────┴────────────────────────────┘
```

## 7. Các khối trong trình dựng

| Khối | Thuộc tính chính |
|---|---|
| Banner | ảnh, tiêu đề, mô tả, nút (chữ + link), căn chữ |
| Lưới sản phẩm | tiêu đề; nguồn: theo danh mục / tự chọn / mới nhất / đang giảm giá; số lượng 1–24; số cột 2–4 |
| Sản phẩm nổi bật | một sản phẩm, vị trí ảnh |
| Lưới danh mục | chọn danh mục, số cột |
| Ảnh + chữ | ảnh, vị trí ảnh, tiêu đề, đoạn chữ, nút |
| Đoạn văn | văn bản có định dạng |
| Bộ ảnh | nhiều ảnh, mỗi ảnh có link tùy chọn |
| Nút | chữ, link, kiểu |
| Cột | 2–4 cột, chứa khối khác |
| Khoảng cách | nhỏ / vừa / lớn |

Số cột tự giảm trên tablet và điện thoại. Các khối dùng CSS Modules, không dùng antd, để giao diện website tách khỏi quản trị và hiển thị ổn định trong khung xem của Puck. antd chỉ dùng cho quản trị và ô nhập tùy biến trong bảng thuộc tính.

Mỗi khối lấy dữ liệu có trạng thái đang tải, trống ("Chưa có sản phẩm") và lỗi (nút thử lại). Lỗi một khối không làm hỏng cả trang.

## 8. Link

Dùng một ô nhập chung cho mọi link:

```ts
type Link =
  | { type: 'product' | 'category' | 'page'; id: string; newTab?: boolean }
  | { type: 'url'; url: string; newTab?: boolean };
```

- Link nội bộ lưu **id**, đường dẫn được tính lúc hiển thị, nên đổi slug không làm hỏng link.
- URL ngoài chỉ nhận `http`, `https`, `tel`, `mailto` hoặc đường dẫn bắt đầu bằng một dấu `/`. Các loại khác như `javascript:` bị từ chối.
- Đích bị xóa, hoặc trang đích chưa xuất bản: website hiện chữ không bấm được; trình dựng hiện cảnh báo.

## 9. Dữ liệu

```ts
Category { id, name, slug, image, order }
Product  { id, name, slug, sku, categoryId, price, salePrice?, images[], shortDescription,
           description, material, dimensions, visible, createdAt, updatedAt }
Page     { id, title, slug, isHome, draft: PuckData, published?: PuckData,
           publishedAt?, updatedAt }
Site     { companyName, logo, phone, address, headerMenu: {label, link}[],
           footerLinks: {label, link}[] }
```

Quy tắc:

- Slug tự sinh từ tên tiếng Việt (bỏ dấu), sửa được, không trùng trong cùng loại. Slug trang không được là `admin`, `san-pham`, `danh-muc`, `api`.
- `salePrice` phải nhỏ hơn `price`.
- Luôn có đúng một trang chủ. Không xóa được trang chủ, và trang phải xuất bản rồi mới đặt làm trang chủ được.
- Danh mục còn sản phẩm thì không xóa được; báo số sản phẩm còn lại.
- Sản phẩm ẩn hoặc đã xóa không hiện trên website; khối tự chọn bỏ qua chúng.
- Lưu nháp không ảnh hưởng bản đã xuất bản. Trạng thái hiển thị: Nháp / Đã xuất bản / Có thay đổi chưa xuất bản.
- Gỡ xuất bản được với mọi trang trừ trang chủ; trang trở về Nháp và nội dung nháp giữ nguyên. [Đề xuất]
- Đổi tên hoặc slug của trang có hiệu lực ngay, không cần xuất bản lại. [Đề xuất]
- Rời trình dựng khi chưa lưu thì hỏi lại.

## 10. API giả

- Màn hình và khối gọi HTTP thật tới `/api/...` qua một lớp client có kiểu dữ liệu. MSW (Mock Service Worker) chặn các lệnh gọi này và trả lời trong trình duyệt. [Đề xuất]
- Dữ liệu lưu ở `localStorage`, có số phiên bản. Lần đầu mở, hoặc dữ liệu hỏng/khác phiên bản, thì nạp lại dữ liệu mẫu.
- MSW chạy cả ở bản build để demo được. Địa chỉ API đặt bằng `VITE_API_URL`; tắt giả bằng `VITE_USE_MOCK=false`.
- Độ trễ giả khoảng 300 ms để thấy trạng thái đang tải.
- Gọi dữ liệu và bộ nhớ đệm phía giao diện dùng TanStack Query.

Các endpoint: CRUD cho `/api/products` (lọc `categoryId`, `q`, `sort`, `onSale`, `ids`, `visible`, `page`, `pageSize`), `/api/categories`, `/api/pages`; thêm `POST /api/pages/:id/publish`, `POST /api/pages/:id/unpublish`, `POST /api/pages/:id/home`, `POST /api/pages/:id/duplicate`, `GET /api/public/pages/:slug`, `GET /api/public/home`, `GET|PUT /api/site`, `GET /api/media`. Đây là hợp đồng để máy chủ thật sau này làm theo. Lỗi trả `{ code, message, fields? }`, `message` bằng tiếng Việt. Các quy tắc ở mục 9 được kiểm tra trong API giả, không chỉ ở form.

`localStorage` đầy: báo lỗi rõ ràng và giữ nguyên nội dung đang sửa.

## 11. Dữ liệu mẫu

6 danh mục (Sofa, Bàn ăn, Giường, Tủ, Ghế, Trang trí), khoảng 30 sản phẩm có giá VND hợp lý và vài sản phẩm giảm giá, 4 trang (Trang chủ, Giới thiệu, Khuyến mãi, và một trang Nháp), menu đầy đủ. Tên công ty là tên hư cấu. Ảnh mẫu lưu trong dự án: ảnh giấy phép tự do có ghi nguồn, hoặc hình minh họa SVG tự vẽ nếu không có ảnh phù hợp.

## 12. Kiểm thử và tiêu chí hoàn thành

Kiểm thử tự động (Vitest, Testing Library): tạo slug, kiểm tra và tính link, quy tắc API giả, khối động ở các trạng thái. Một luồng Playwright chạy từ đầu đến cuối:

1. Tạo trang, kéo Banner và Lưới sản phẩm vào.
2. Gắn link sản phẩm vào nút của banner, lưu nháp: website chưa đổi.
3. Xuất bản: website hiện trang, bấm nút tới đúng sản phẩm.
4. Đổi giá và slug sản phẩm: trang hiện giá mới, link vẫn đúng, không cần xuất bản lại.
5. Tải lại trình duyệt: dữ liệu còn nguyên.

## 13. Để người làm tự quyết

Cấu trúc thư mục, màu sắc và kiểu chữ (hướng: sáng, ấm, nhiều khoảng trắng, ảnh lớn), cách chia component, thư viện router.
