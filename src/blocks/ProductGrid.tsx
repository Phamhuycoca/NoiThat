import type { ComponentConfig, Fields } from '@puckeditor/core';
import { type ProductQuery, useProducts } from '../api/products';
import { DataState } from '../site/DataState';
import { ProductList } from '../site/ProductCard';
import ui from '../site/ui.module.css';
import { clampColumns, clampInt, columnOptions } from './clampInt';
import { categoryField, productsField } from './fields';
import { Section } from './Section';

export interface ProductGridProps {
  title: string;
  source: 'category' | 'manual' | 'newest' | 'sale';
  categoryId: string;
  productIds: string[];
  limit: number;
  columns: number;
}

/** null nghĩa là người dùng chưa chọn gì nên không cần gọi API. */
function toQuery({ source, categoryId, productIds, limit }: ProductGridProps): ProductQuery | null {
  // Tự chọn thì hiện hết những gì đã chọn.
  if (source === 'manual') return productIds?.length ? { ids: productIds, visible: true, pageSize: 100 } : null;
  const base: ProductQuery = { visible: true, sort: 'newest', pageSize: clampInt(limit, 1, 24, 8) };
  if (source === 'category') return categoryId ? { ...base, categoryId } : null;
  return source === 'sale' ? { ...base, onSale: true } : base;
}

function Grid(props: ProductGridProps) {
  const query = toQuery(props);
  const products = useProducts(query ?? {}, { enabled: !!query });
  return (
    <Section title={props.title}>
      {query ? (
        <DataState query={products} isEmpty={(d) => d.items.length === 0} emptyText="Chưa có sản phẩm">
          {(d) => <ProductList products={d.items} columns={clampColumns(props.columns, 4)} />}
        </DataState>
      ) : (
        <p className={ui.state}>Chưa có sản phẩm</p>
      )}
    </Section>
  );
}

const fields: Fields<ProductGridProps> = {
  title: { type: 'text', label: 'Tiêu đề' },
  source: {
    type: 'radio',
    label: 'Lấy sản phẩm từ',
    options: [
      { label: 'Danh mục', value: 'category' },
      { label: 'Tự chọn', value: 'manual' },
      { label: 'Mới nhất', value: 'newest' },
      { label: 'Đang giảm giá', value: 'sale' },
    ],
  },
  categoryId: categoryField('Danh mục'),
  productIds: productsField('Sản phẩm'),
  limit: { type: 'number', label: 'Số lượng (1 đến 24)', min: 1, max: 24 },
  columns: { type: 'select', label: 'Số cột', options: columnOptions },
};

export const ProductGrid: ComponentConfig<ProductGridProps> = {
  label: 'Lưới sản phẩm',
  fields,
  resolveFields: ({ props }) => {
    const { categoryId, productIds, limit, ...common } = fields;
    if (props.source === 'manual') return { ...common, productIds } as typeof fields;
    if (props.source === 'category') return { ...common, categoryId, limit } as typeof fields;
    return { ...common, limit } as typeof fields;
  },
  defaultProps: { title: 'Sản phẩm mới', source: 'newest', categoryId: '', productIds: [], limit: 8, columns: 4 },
  render: ({ puck: _puck, ...props }) => <Grid {...props} />,
};
