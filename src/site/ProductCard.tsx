import type { CSSProperties } from 'react';
import { formatVnd } from '../lib/money';
import type { Product } from '../types';
import css from './ProductCard.module.css';
import { SiteImage } from './SiteImage';
import { SiteLink } from './SiteLink';
import ui from './ui.module.css';

export function Price({ product }: { product: Product }) {
  const { price, salePrice } = product;
  if (salePrice === null) {
    return (
      <div className={css.price}>
        <strong>{formatVnd(price)}</strong>
      </div>
    );
  }
  return (
    <div className={`${css.price} ${css.sale}`}>
      <strong>{formatVnd(salePrice)}</strong>
      <del>{formatVnd(price)}</del>
    </div>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const discount = product.salePrice !== null && Math.round((1 - product.salePrice / product.price) * 100);
  return (
    <article className={css.card}>
      <SiteImage src={product.images[0]} alt={product.name} className={css.media} />
      {!!discount && <span className={css.badge}>-{discount}%</span>}
      <h3>
        <SiteLink to={`/san-pham/${product.slug}`} className={css.name}>
          {product.name}
        </SiteLink>
      </h3>
      <Price product={product} />
    </article>
  );
}

export function ProductList({ products, columns }: { products: Product[]; columns: 2 | 3 | 4 }) {
  return (
    <div className={ui.grid} data-cols={columns} style={{ '--cols': columns } as CSSProperties}>
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
