import { useParams, useSearchParams } from 'react-router';
import { useCategories } from '../api/categories';
import { useProducts } from '../api/products';
import type { Category } from '../types';
import { DataState } from './DataState';
import { NotFound } from './NotFound';
import { ProductList } from './ProductCard';
import css from './ProductPage.module.css';
import ui from './ui.module.css';
import { useTitle } from './useTitle';

const PAGE_SIZE = 24;

function Listing({ category }: { category: Category }) {
  useTitle(category.name);
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Math.trunc(Number(params.get('trang'))) || 1);
  const products = useProducts({ categoryId: category.id, visible: true, page, pageSize: PAGE_SIZE });
  const go = (n: number) => setParams(n > 1 ? { trang: String(n) } : {});

  return (
    <div className={ui.container} style={{ paddingBlock: 40 }}>
      <h1 style={{ marginBottom: 28 }}>{category.name}</h1>
      <DataState query={products} isEmpty={(d) => d.items.length === 0} emptyText="Chưa có sản phẩm">
        {({ items, total }) => {
          const last = Math.ceil(total / PAGE_SIZE);
          return (
            <>
              <ProductList products={items} columns={4} />
              {last > 1 && (
                <div className={css.pager}>
                  <button type="button" className={ui.outline} disabled={page <= 1} onClick={() => go(page - 1)}>
                    Trước
                  </button>
                  <span>
                    Trang {page} / {last}
                  </span>
                  <button type="button" className={ui.outline} disabled={page >= last} onClick={() => go(page + 1)}>
                    Sau
                  </button>
                </div>
              )}
            </>
          );
        }}
      </DataState>
    </div>
  );
}

export function CategoryPage() {
  const { slug = '' } = useParams();
  const query = useCategories({ slug });
  if (query.data?.length === 0) return <NotFound />;
  return (
    <DataState query={query} isEmpty={() => false} emptyText="">
      {([category]) => <Listing key={category.id} category={category} />}
    </DataState>
  );
}
