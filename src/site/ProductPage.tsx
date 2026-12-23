import { useState } from 'react';
import { useParams } from 'react-router';
import { useProducts } from '../api/products';
import { useSite } from '../api/site';
import type { Product } from '../types';
import { DataState } from './DataState';
import { NotFound } from './NotFound';
import { Price } from './ProductCard';
import css from './ProductPage.module.css';
import { SiteImage } from './SiteImage';
import { telHref } from './SiteLayout';
import ui from './ui.module.css';
import { useTitle } from './useTitle';

function Detail({ product }: { product: Product }) {
  useTitle(product.name);
  const phone = useSite().data?.phone;
  const [index, setIndex] = useState(0);
  const image = product.images[index] ?? product.images[0];
  const specs = [
    ['Mã sản phẩm', product.sku],
    ['Chất liệu', product.material],
    ['Kích thước', product.dimensions],
  ].filter(([, value]) => value);

  return (
    <div className={`${ui.container} ${css.layout}`}>
      <div>
        <SiteImage src={image} alt={product.name} className={css.main} />
        {product.images.length > 1 && (
          <div className={css.thumbs}>
            {product.images.map((src, i) => (
              <button key={i} type="button" aria-label={`Ảnh ${i + 1}`} aria-pressed={src === image} onClick={() => setIndex(i)}>
                <img src={src} alt="" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className={css.info}>
        <h1>{product.name}</h1>
        <div className={css.price}>
          <Price product={product} />
        </div>
        {product.shortDescription && <p>{product.shortDescription}</p>}
        {phone && (
          <a href={telHref(phone)} className={ui.button}>
            Gọi {phone}
          </a>
        )}
        {specs.length > 0 && (
          <dl className={css.specs}>
            {specs.map(([label, value]) => (
              <div key={label} style={{ display: 'contents' }}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {product.description && <p className={css.description}>{product.description}</p>}
      </div>
    </div>
  );
}

export function ProductPage() {
  const { slug = '' } = useParams();
  const query = useProducts({ slug, visible: true });
  if (query.data?.items.length === 0) return <NotFound />;
  return (
    <DataState query={query} isEmpty={() => false} emptyText="">
      {({ items: [product] }) => <Detail key={product.id} product={product} />}
    </DataState>
  );
}
