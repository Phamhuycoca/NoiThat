import type { ComponentConfig } from '@puckeditor/core';
import { useProducts } from '../api/products';
import { DataState } from '../site/DataState';
import { Price } from '../site/ProductCard';
import { SiteLink } from '../site/SiteLink';
import ui from '../site/ui.module.css';
import { productField } from './fields';
import { EditorHint, Section } from './Section';
import { type ImageSide, imageSideOptions, Split } from './Split';
import css from './Split.module.css';

export interface FeaturedProductProps {
  productId: string;
  imageSide: ImageSide;
}

function Featured({ productId, imageSide }: FeaturedProductProps) {
  const query = useProducts({ ids: [productId], visible: true }, { enabled: !!productId });
  if (!productId) return <EditorHint>Chọn một sản phẩm ở bảng bên phải</EditorHint>;
  if (query.data?.items.length === 0) return <EditorHint>Sản phẩm không còn</EditorHint>;
  return (
    <Section>
      <DataState query={query} isEmpty={() => false} emptyText="">
        {({ items: [product] }) => (
          <Split image={product.images[0]} alt={product.name} side={imageSide}>
            <h2>{product.name}</h2>
            <div className={css.price}>
              <Price product={product} />
            </div>
            {product.shortDescription && <p>{product.shortDescription}</p>}
            <SiteLink to={`/san-pham/${product.slug}`} className={ui.button}>
              Xem chi tiết
            </SiteLink>
          </Split>
        )}
      </DataState>
    </Section>
  );
}

export const FeaturedProduct: ComponentConfig<FeaturedProductProps> = {
  label: 'Sản phẩm nổi bật',
  fields: {
    productId: productField('Sản phẩm'),
    imageSide: { type: 'radio', label: 'Vị trí ảnh', options: imageSideOptions },
  },
  defaultProps: { productId: '', imageSide: 'left' },
  render: ({ productId, imageSide }) => <Featured productId={productId} imageSide={imageSide} />,
};
