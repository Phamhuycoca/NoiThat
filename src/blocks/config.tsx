import type { Config } from '@puckeditor/core';
import type { ReactNode } from 'react';
import { useRenderMode } from '../site/RenderMode';
import '../site/theme.css';
import type { PuckData } from '../types';
import { Banner } from './Banner';
import { ButtonBlock } from './ButtonBlock';
import { CategoryGrid } from './CategoryGrid';
import { Columns } from './Columns';
import { FeaturedProduct } from './FeaturedProduct';
import { Gallery } from './Gallery';
import { ImageText } from './ImageText';
import { ProductGrid } from './ProductGrid';
import { RichTextBlock } from './RichTextBlock';
import { Spacer } from './Spacer';

/** Khung xem của trình dựng không có SiteLayout bao ngoài, nên tự gắn kiểu của website. */
function Root({ children }: { children: ReactNode }) {
  return useRenderMode() === 'edit' ? <div className="site">{children}</div> : <>{children}</>;
}

/** Tên khối và tên thuộc tính là định dạng lưu trữ: đổi tên sẽ làm hỏng các trang đã lưu. */
export const puckConfig: Config = {
  components: {
    Banner,
    ImageText,
    RichText: RichTextBlock,
    Gallery,
    Button: ButtonBlock,
    ProductGrid,
    FeaturedProduct,
    CategoryGrid,
    Columns,
    Spacer,
  } as Config['components'],
  categories: {
    content: { title: 'Nội dung', components: ['Banner', 'ImageText', 'RichText', 'Gallery', 'Button'] },
    products: { title: 'Sản phẩm', components: ['ProductGrid', 'FeaturedProduct', 'CategoryGrid'] },
    layout: { title: 'Bố cục', components: ['Columns', 'Spacer'] },
  },
  root: {
    fields: {},
    render: ({ children }: { children: ReactNode }) => <Root>{children}</Root>,
  },
};

export const EMPTY_PAGE: PuckData = { root: { props: {} }, content: [] };
