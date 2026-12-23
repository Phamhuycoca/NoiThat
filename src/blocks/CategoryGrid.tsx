import type { ComponentConfig } from '@puckeditor/core';
import type { CSSProperties } from 'react';
import { useCategories } from '../api/categories';
import { DataState } from '../site/DataState';
import { SiteLink } from '../site/SiteLink';
import ui from '../site/ui.module.css';
import css from './CategoryGrid.module.css';
import { clampColumns, columnOptions } from './clampInt';
import { categoriesField } from './fields';
import { Section } from './Section';

export interface CategoryGridProps {
  categoryIds: string[];
  columns: number;
}

function Grid({ categoryIds = [], columns }: CategoryGridProps) {
  const query = useCategories();
  const cols = clampColumns(columns, 3);
  return (
    <Section>
      <DataState query={query} isEmpty={(d) => d.length === 0} emptyText="Chưa có danh mục">
        {(all) => (
          <div className={ui.grid} data-cols={cols} style={{ '--cols': cols } as CSSProperties}>
            {(categoryIds.length ? categoryIds.flatMap((id) => all.find((c) => c.id === id) ?? []) : all).map((c) => (
              <SiteLink key={c.id} to={`/danh-muc/${c.slug}`} className={css.card}>
                {c.image && <img src={c.image} alt="" className={css.image} loading="lazy" />}
                <span className={css.name}>{c.name}</span>
              </SiteLink>
            ))}
          </div>
        )}
      </DataState>
    </Section>
  );
}

export const CategoryGrid: ComponentConfig<CategoryGridProps> = {
  label: 'Lưới danh mục',
  fields: {
    categoryIds: categoriesField('Danh mục'),
    columns: { type: 'select', label: 'Số cột', options: columnOptions },
  },
  defaultProps: { categoryIds: [], columns: 3 },
  render: ({ categoryIds, columns }) => <Grid categoryIds={categoryIds} columns={columns} />,
};
