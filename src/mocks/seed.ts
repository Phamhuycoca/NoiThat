import { slugify } from '../lib/slug';
import type { Category, MediaItem, Page, Product, PuckData } from '../types';
import type { Db } from './db';

type Row = [name: string, price: number, salePrice: number | null, material: string, dimensions: string, intro: string];

const CATALOG: { name: string; rows: Row[] }[] = [
  {
    name: 'Sofa',
    rows: [
      ['Sofa băng ba chỗ Hạ Long', 18_900_000, 15_900_000, 'Khung gỗ sồi, vải bố', '220 x 90 x 82 cm', 'Dáng thấp, đệm dày, hợp phòng khách vừa.'],
      ['Sofa góc chữ L Đà Lạt', 28_500_000, null, 'Khung gỗ dầu, vải nhung', '280 x 170 x 85 cm', 'Góc nằm rộng cho cả gia đình.'],
      ['Sofa hai chỗ Hội An', 12_400_000, null, 'Khung gỗ cao su, vải lanh', '155 x 85 x 80 cm', 'Nhỏ gọn cho căn hộ.'],
      ['Sofa da Tràng An', 42_000_000, 37_500_000, 'Khung gỗ sồi, da bò', '230 x 95 x 80 cm', 'Da mềm, càng dùng càng đẹp.'],
      ['Sofa giường Mộc Châu', 14_800_000, null, 'Khung thép, vải bố', '200 x 95 x 85 cm', 'Kéo ra thành giường trong vài giây.'],
    ],
  },
  {
    name: 'Bàn ăn',
    rows: [
      ['Bàn ăn sáu ghế Sông Hồng', 16_500_000, null, 'Gỗ sồi tự nhiên', '180 x 90 x 75 cm', 'Mặt bàn liền tấm, vân gỗ rõ.'],
      ['Bàn ăn tròn Sen', 9_800_000, 8_600_000, 'Gỗ tần bì', 'Đường kính 120 x 75 cm', 'Bốn người ngồi thoải mái.'],
      ['Bàn ăn mở rộng Cửu Long', 19_900_000, null, 'Gỗ óc chó', '140-200 x 90 x 75 cm', 'Kéo dài thêm khi nhà có khách.'],
      ['Bàn ăn mặt đá Ngũ Hành', 24_000_000, null, 'Đá nung kết, chân thép', '160 x 90 x 75 cm', 'Chống trầy, dễ lau chùi.'],
      ['Bàn ăn gấp gọn Bếp Nhỏ', 4_900_000, null, 'Gỗ cao su', '120 x 75 x 75 cm', 'Gấp sát tường khi không dùng.'],
    ],
  },
  {
    name: 'Giường',
    rows: [
      ['Giường ngủ gỗ sồi An Nhiên', 15_600_000, null, 'Gỗ sồi', '180 x 200 cm', 'Thanh phản chắc, không kêu.'],
      ['Giường bọc nệm Mây', 17_800_000, 14_900_000, 'Khung gỗ, vải nhung', '160 x 200 cm', 'Đầu giường êm để tựa đọc sách.'],
      ['Giường có ngăn kéo Gọn', 13_900_000, null, 'Gỗ MDF chống ẩm', '160 x 200 cm', 'Bốn ngăn kéo lớn dưới gầm.'],
      ['Giường đơn Măng Non', 6_700_000, null, 'Gỗ thông', '100 x 200 cm', 'Cạnh bo tròn cho phòng trẻ em.'],
      ['Giường tầng Bạn Nhỏ', 11_500_000, null, 'Gỗ thông', '120 x 200 cm', 'Thang rộng, lan can cao.'],
    ],
  },
  {
    name: 'Tủ',
    rows: [
      ['Tủ quần áo ba cánh Bình Minh', 14_200_000, null, 'Gỗ MDF phủ veneer', '150 x 60 x 210 cm', 'Chia ngăn treo và ngăn gấp.'],
      ['Tủ cánh lùa Hoàng Hôn', 18_300_000, 16_200_000, 'Gỗ MDF, ray giảm chấn', '180 x 62 x 220 cm', 'Hợp phòng ngủ hẹp.'],
      ['Tủ giày Hiên Nhà', 3_600_000, null, 'Gỗ cao su', '80 x 32 x 110 cm', 'Chứa khoảng 20 đôi.'],
      ['Tủ kệ tivi Phố', 7_400_000, null, 'Gỗ tần bì', '180 x 40 x 45 cm', 'Có lỗ luồn dây gọn gàng.'],
      ['Tủ sách Trạng Nguyên', 8_900_000, null, 'Gỗ sồi', '100 x 32 x 200 cm', 'Sáu tầng, chịu tải tốt.'],
    ],
  },
  {
    name: 'Ghế',
    rows: [
      ['Ghế ăn lưng cong Lá', 1_650_000, null, 'Gỗ tần bì', '46 x 52 x 80 cm', 'Lưng ôm, ngồi lâu không mỏi.'],
      ['Ghế bành đọc sách Chiều', 7_900_000, 6_500_000, 'Khung gỗ, vải bố', '78 x 82 x 95 cm', 'Kèm gối tựa lưng.'],
      ['Ghế thư giãn Võng', 9_200_000, null, 'Gỗ uốn, da', '70 x 95 x 100 cm', 'Độ ngả vừa phải.'],
      ['Ghế làm việc Tập Trung', 3_450_000, null, 'Khung thép, lưới', '62 x 62 x 110 cm', 'Chỉnh được chiều cao.'],
      ['Ghế đôn Trống', 1_200_000, null, 'Vải nhung', '40 x 40 x 45 cm', 'Bên trong có chỗ để đồ.'],
    ],
  },
  {
    name: 'Trang trí',
    rows: [
      ['Đèn cây đọc sách Trăng', 2_300_000, 1_890_000, 'Thép, chao vải', '40 x 40 x 155 cm', 'Ánh sáng vàng dịu.'],
      ['Chậu cây để sàn Vườn', 850_000, null, 'Gốm', '35 x 35 x 40 cm', 'Có đĩa hứng nước.'],
      ['Bộ tranh treo tường Đất', 1_350_000, null, 'In canvas, khung gỗ', '40 x 60 cm, hai tấm', 'Tông đất ấm.'],
      ['Thảm dệt Ruộng Bậc Thang', 3_900_000, null, 'Len pha cotton', '160 x 230 cm', 'Dệt dày, không rụng sợi.'],
      ['Gối tựa Cỏ Lau', 290_000, null, 'Vải lanh', '45 x 45 cm', 'Vỏ tháo giặt được.'],
    ],
  },
];

const day = (n: number) => new Date(Date.UTC(2026, 9, 1 + n)).toISOString();

type Block = PuckData['content'][number];
const block = (type: string, id: string, props: object): Block => ({ type, props: { id: `${type}-${id}`, ...props } });
const content = (...blocks: Block[]): PuckData => ({ root: { props: {} }, content: blocks });
const toCategory = (id: string) => ({ type: 'category', id });
const toPage = (id: string) => ({ type: 'page', id });

const homePage = () =>
  content(
    block('Banner', 'home', {
      image: '/samples/banner-1.svg',
      title: 'Nội thất gỗ cho ngôi nhà ấm',
      description: 'Thiết kế gọn, vật liệu bền và màu sắc dễ sống cùng nhiều năm.',
      buttonLabel: 'Xem sofa',
      buttonLink: toCategory('cat-sofa'),
      align: 'left',
    }),
    block('CategoryGrid', 'home', { categoryIds: [], columns: 3 }),
    block('ProductGrid', 'home-new', { title: 'Hàng mới về', source: 'newest', categoryId: '', productIds: [], limit: 8, columns: 4 }),
    block('FeaturedProduct', 'home', { productId: 'sp-ghe-2', imageSide: 'right' }),
    block('ImageText', 'home', {
      image: '/samples/ban-an-3.svg',
      imageSide: 'left',
      title: 'Bữa cơm ngon hơn ở một chiếc bàn tốt',
      text: 'Chọn bàn theo số người ngồi thường ngày, chừa thêm chỗ cho khách. Mỗi mẫu đều ghi rõ kích thước để bạn đo trước ở nhà.',
      buttonLabel: 'Xem bàn ăn',
      buttonLink: toCategory('cat-ban-an'),
    }),
  );

const aboutPage = () =>
  content(
    block('Banner', 'about', {
      image: '/samples/banner-2.svg',
      title: 'Về chúng tôi',
      description: 'Một xưởng mộc nhỏ làm đồ dùng hằng ngày.',
      buttonLabel: '',
      align: 'center',
    }),
    block('RichText', 'about', {
      content:
        '<h2>Làm ít, làm kỹ</h2><p>Chúng tôi chọn <strong>gỗ có nguồn gốc rõ ràng</strong>, làm từng mẫu với số lượng vừa phải và kiểm tra trước khi giao.</p><ul><li><p>Đo đạc và tư vấn theo phòng thật</p></li><li><p>Lắp đặt tận nhà</p></li></ul>',
    }),
    block('Columns', 'about', {
      count: 2,
      col1: [
        block('ImageText', 'about-1', { image: '/samples/tu-2.svg', imageSide: 'left', title: 'Vật liệu', text: 'Gỗ sồi, tần bì và óc chó.', buttonLabel: '' }),
      ],
      col2: [
        block('ImageText', 'about-2', { image: '/samples/ghe-3.svg', imageSide: 'left', title: 'Tay nghề', text: 'Mộng gỗ được ghép và mài bằng tay.', buttonLabel: '' }),
      ],
      col3: [],
      col4: [],
    }),
    block('Spacer', 'about', { size: 'medium' }),
    block('Gallery', 'about', {
      images: [
        { image: '/samples/trang-tri-1.svg', alt: 'Đèn đọc sách', link: toCategory('cat-trang-tri') },
        { image: '/samples/giuong-2.svg', alt: 'Phòng ngủ', link: toCategory('cat-giuong') },
        { image: '/samples/sofa-3.svg', alt: 'Phòng khách', link: toCategory('cat-sofa') },
      ],
      columns: 3,
    }),
  );

const salePage = () =>
  content(
    block('Banner', 'sale', {
      image: '/samples/banner-1.svg',
      title: 'Khuyến mãi trong tháng',
      description: 'Giá trên trang đã là giá sau khi giảm.',
      buttonLabel: '',
      align: 'left',
    }),
    block('ProductGrid', 'sale', { title: 'Đang giảm giá', source: 'sale', categoryId: '', productIds: [], limit: 24, columns: 4 }),
    block('Button', 'sale', { label: 'Về trang chủ', link: toPage('page-home'), variant: 'outline' }),
  );

const newPage = () =>
  content(
    block('Banner', 'new', {
      image: '/samples/banner-2.svg',
      title: 'Bộ sưu tập mới',
      description: 'Trang này còn là bản nháp, khách chưa xem được.',
      buttonLabel: '',
      align: 'center',
    }),
    block('ProductGrid', 'new', {
      title: 'Chọn riêng cho bộ sưu tập',
      source: 'manual',
      categoryId: '',
      productIds: ['sp-sofa-2', 'sp-ban-an-3', 'sp-ghe-3', 'sp-trang-tri-4'],
      limit: 8,
      columns: 2,
    }),
  );

function page(id: string, title: string, slug: string, content: PuckData, published: boolean, isHome = false): Page {
  return {
    id, title, slug, isHome,
    draft: content,
    published: published ? structuredClone(content) : null,
    publishedAt: published ? day(40) : null,
    updatedAt: day(40),
  };
}

export function createSeed(): Db {
  const categories: Category[] = CATALOG.map(({ name }, i) => ({
    id: `cat-${slugify(name)}`,
    name,
    slug: slugify(name),
    image: `/samples/${slugify(name)}-1.svg`,
    order: i + 1,
  }));

  const products: Product[] = CATALOG.flatMap(({ name: category, rows }, ci) =>
    rows.map(([name, price, salePrice, material, dimensions, intro], i) => {
      const base = slugify(category);
      const created = day(ci + i * 6);
      return {
        id: `sp-${base}-${i + 1}`,
        name,
        slug: slugify(name),
        sku: `${base.replace(/-/g, '').slice(0, 3).toUpperCase()}-${String(i + 1).padStart(3, '0')}`,
        categoryId: categories[ci].id,
        price,
        salePrice,
        images: [0, 1].map((k) => `/samples/${base}-${((i + k) % 3) + 1}.svg`),
        shortDescription: intro,
        description: `${intro} Sản phẩm làm từ ${material.toLowerCase()}, hoàn thiện kỹ từng chi tiết và được kiểm tra trước khi giao.`,
        material,
        dimensions,
        visible: true,
        createdAt: created,
        updatedAt: created,
      };
    }),
  );

  const pages: Page[] = [
    page('page-home', 'Trang chủ', 'trang-chu', homePage(), true, true),
    page('page-about', 'Giới thiệu', 'gioi-thieu', aboutPage(), true),
    page('page-sale', 'Khuyến mãi', 'khuyen-mai', salePage(), true),
    page('page-new', 'Bộ sưu tập mới', 'bo-suu-tap-moi', newPage(), false),
  ];

  const media: MediaItem[] = [
    { id: 'media-banner-1', url: '/samples/banner-1.svg', name: 'Phòng khách' },
    { id: 'media-banner-2', url: '/samples/banner-2.svg', name: 'Phòng ăn' },
    ...CATALOG.flatMap(({ name }) =>
      [1, 2, 3].map((n) => ({
        id: `media-${slugify(name)}-${n}`,
        url: `/samples/${slugify(name)}-${n}.svg`,
        name: `${name} ${n}`,
      })),
    ),
    { id: 'media-logo', url: '/samples/logo.svg', name: 'Logo' },
  ];

  return {
    categories,
    products,
    pages,
    media,
    site: {
      companyName: 'Nội Thất Mộc An',
      logo: '/samples/logo.svg',
      phone: '0901 234 567',
      address: '12 Đường Mẫu, Quận Mẫu, TP. Hồ Chí Minh',
      headerMenu: [
        { label: 'Trang chủ', link: { type: 'page', id: 'page-home' } },
        { label: 'Sofa', link: { type: 'category', id: 'cat-sofa' } },
        { label: 'Bàn ăn', link: { type: 'category', id: 'cat-ban-an' } },
        { label: 'Giường', link: { type: 'category', id: 'cat-giuong' } },
        { label: 'Khuyến mãi', link: { type: 'page', id: 'page-sale' } },
        { label: 'Giới thiệu', link: { type: 'page', id: 'page-about' } },
      ],
      footerLinks: [
        { label: 'Giới thiệu', link: { type: 'page', id: 'page-about' } },
        { label: 'Khuyến mãi', link: { type: 'page', id: 'page-sale' } },
        { label: 'Tủ', link: { type: 'category', id: 'cat-tu' } },
        { label: 'Trang trí', link: { type: 'category', id: 'cat-trang-tri' } },
      ],
    },
  };
}
