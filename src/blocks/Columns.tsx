import type { ComponentConfig, Slot } from '@puckeditor/core';
import type { CSSProperties } from 'react';
import ui from '../site/ui.module.css';
import { clampColumns, columnOptions } from './clampInt';
import css from './Columns.module.css';

export interface ColumnsProps {
  count: number;
  col1: Slot;
  col2: Slot;
  col3: Slot;
  col4: Slot;
}

export const Columns: ComponentConfig<ColumnsProps> = {
  label: 'Cột',
  fields: {
    count: { type: 'radio', label: 'Số cột', options: columnOptions },
    col1: { type: 'slot' },
    col2: { type: 'slot' },
    col3: { type: 'slot' },
    col4: { type: 'slot' },
  },
  defaultProps: { count: 2, col1: [], col2: [], col3: [], col4: [] },
  // Giảm số cột chỉ ẩn cột thừa; tăng lại thì nội dung cũ vẫn còn.
  render: ({ count, col1, col2, col3, col4 }) => {
    const cols = clampColumns(count, 2);
    return (
      <div className={ui.container}>
        <div className={ui.grid} data-cols={cols} style={{ '--cols': cols } as CSSProperties}>
          {[col1, col2, col3, col4].slice(0, cols).map((Col, i) => (
            <Col key={i} className={css.col} />
          ))}
        </div>
      </div>
    );
  },
};
