import { expect, type Page, test } from '@playwright/test';

const canvas = (page: Page) => page.frameLocator('iframe').first();
/** Puck dựng thêm một bảng thuộc tính ẩn cho màn hình nhỏ, nên chỉ lấy ô đang hiện. */
const field = (page: Page, label: string) => page.locator(`[aria-label="${label}"]:visible`);
const option = (page: Page, text: string) => page.locator('.ant-select-item-option-content:visible', { hasText: text });

async function openBuilder(page: Page, title: string) {
  await page.goto('/admin/pages');
  await page.getByRole('link', { name: title, exact: true }).click();
  await expect(page.getByTestId('drawer-item:Banner')).toBeVisible();
}

/** Kéo một khối từ danh sách bên trái vào trang, ở vị trí tính theo tỉ lệ chiều cao vùng thả. */
async function dragBlock(page: Page, key: string, at: number) {
  const from = (await page.getByTestId(`drawer-item:${key}`).boundingBox())!;
  const zone = (await canvas(page).locator('[data-puck-dropzone]').first().boundingBox())!;
  const x = zone.x + zone.width / 2;
  const y = Math.min(zone.y + zone.height * at, 660);
  await page.mouse.move(from.x + 20, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + 60, from.y + 40, { steps: 6 });
  await page.mouse.move(x, y, { steps: 20 });
  await page.waitForTimeout(300);
  await page.mouse.move(x, y + 4, { steps: 4 });
  await page.waitForTimeout(200);
  await page.mouse.up();
}

test('dựng trang, gắn link, xuất bản, rồi đổi giá và đường dẫn sản phẩm', async ({ page, context }) => {
  await page.goto('/admin/pages');
  await page.getByRole('button', { name: 'Tạo trang' }).click();
  await page.getByLabel('Tên trang').fill('Ưu đãi Đông');
  await page.getByRole('button', { name: 'Tạo', exact: true }).click();
  await expect(page.getByTestId('drawer-item:Banner')).toBeVisible();
  await expect(canvas(page).locator('[data-puck-dropzone]').first()).toBeVisible();

  // 1. Kéo hai khối vào trang.
  await dragBlock(page, 'Banner', 0.4);
  await expect(canvas(page).getByText('Tiêu đề banner')).toBeVisible();
  await dragBlock(page, 'ProductGrid', 0.97);
  await expect(canvas(page).getByRole('article')).toHaveCount(8);

  // Lưới sản phẩm đang được chọn: đổi sang tự chọn đúng một sản phẩm.
  await page.getByText('Tự chọn', { exact: true }).locator('visible=true').click();
  await field(page, 'Chọn sản phẩm').fill('trang an');
  await option(page, 'Sofa da Tràng An').click();
  await expect(canvas(page).getByRole('article')).toHaveCount(1);

  // 2. Gắn link sản phẩm vào nút của banner, lưu nháp: website chưa đổi.
  await page.keyboard.press('Escape');
  await canvas(page).getByText('Tiêu đề banner').click();
  await field(page, 'Loại link').click();
  await option(page, 'Sản phẩm').click();
  await field(page, 'Chọn sản phẩm').fill('trang an');
  await option(page, 'Sofa da Tràng An').click();
  await page.getByRole('button', { name: 'Lưu nháp' }).click();
  await expect(page.getByText('Đã lưu nháp')).toBeVisible();

  const site = await context.newPage();
  await site.goto('/uu-dai-dong');
  await expect(site.getByText('Không tìm thấy trang')).toBeVisible();

  // 3. Xuất bản: khách xem được và bấm nút tới đúng sản phẩm.
  await page.getByRole('button', { name: 'Xuất bản' }).click();
  await expect(page.getByText('Đã xuất bản, website đã cập nhật')).toBeVisible();
  await site.reload();
  await expect(site.getByRole('article')).toContainText('37.500.000');
  await site.getByRole('link', { name: 'Xem ngay' }).click();
  await expect(site).toHaveURL('/san-pham/sofa-da-trang-an');

  // 4. Đổi giá và đường dẫn sản phẩm, không xuất bản lại trang.
  await page.goto('/admin/products');
  await page.getByPlaceholder('Tìm theo tên hoặc mã').fill('Tràng An');
  await expect(page.getByRole('button', { name: 'Sửa' })).toHaveCount(1);
  await page.getByRole('button', { name: 'Sửa' }).click();
  await page.getByLabel('Giá khuyến mãi').fill('35000000');
  await page.getByLabel('Đường dẫn').fill('sofa-da-cao-cap');
  await page.getByRole('button', { name: 'Lưu' }).click();
  await expect(page.getByText('Đã lưu sản phẩm')).toBeVisible();

  await site.goto('/uu-dai-dong');
  await expect(site.getByRole('article')).toContainText('35.000.000');
  await expect(site.getByRole('link', { name: 'Xem ngay' })).toHaveAttribute('href', '/san-pham/sofa-da-cao-cap');

  // 5. Tải lại: dữ liệu còn nguyên.
  await site.reload();
  await expect(site.getByRole('article')).toContainText('35.000.000');
  await page.goto('/admin/pages');
  await expect(page.getByRole('link', { name: 'Ưu đãi Đông' })).toBeVisible();
});

test('chỉ hỏi khi rời trang lúc còn thay đổi chưa lưu', async ({ page }) => {
  await openBuilder(page, 'Giới thiệu');
  await expect(canvas(page).getByText('Tay nghề')).toBeVisible();
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page).toHaveURL('/admin/pages');

  await openBuilder(page, 'Giới thiệu');
  await canvas(page).getByRole('heading', { name: 'Về chúng tôi' }).click();
  await page.locator('input[name="title"]:visible').fill('Tên đang sửa dở');
  await expect(page.getByText('Chưa lưu', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page.getByText('Bạn có thay đổi chưa lưu. Rời trang?')).toBeVisible();
  await page.getByRole('button', { name: 'Ở lại' }).click();
  await expect(canvas(page).getByText('Tên đang sửa dở')).toBeVisible();

  await page.getByRole('button', { name: 'Quay lại' }).click();
  await page.getByRole('button', { name: 'Rời trang' }).click();
  await expect(page).toHaveURL('/admin/pages');
});

test('website dùng được trên điện thoại', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.setViewportSize({ width: 390, height: 844 });

  for (const path of ['/', '/gioi-thieu', '/khuyen-mai', '/danh-muc/sofa', '/san-pham/sofa-da-trang-an']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }

  const menu = page.getByRole('navigation', { name: 'Menu chính' });
  await expect(menu).toBeHidden();
  await page.getByRole('button', { name: 'Menu' }).click();
  await menu.getByRole('link', { name: 'Bàn ăn' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Bàn ăn' })).toBeVisible();
  await expect(menu).toBeHidden();
  expect(errors).toEqual([]);
});
