import type { CSSProperties, MouseEvent } from 'react';
import { Link } from 'react-router';
import { formatVnd } from '../lib/money';
import type { Product } from '../types';
import css from './ProductCard.module.css';
import { useRenderMode } from './RenderMode';
import { SiteImage } from './SiteImage';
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
  const editing = useRenderMode() === 'edit';
  const discount = product.salePrice !== null && Math.round((1 - product.salePrice / product.price) * 100);
  return (
    <article className={css.card}>
      <SiteImage src={product.images[0]} alt={product.name} className={css.media} />
      {!!discount && <span className={css.badge}>-{discount}%</span>}
      <h3>
        <Link
          to={`/san-pham/${product.slug}`}
          className={css.name}
          onClick={editing ? (e: MouseEvent) => e.preventDefault() : undefined}
        >
          {product.name}
        </Link>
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
