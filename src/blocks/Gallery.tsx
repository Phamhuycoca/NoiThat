import type { ComponentConfig } from '@puckeditor/core';
import type { CSSProperties } from 'react';
import { SiteImage } from '../site/SiteImage';
import { SmartLink } from '../site/SmartLink';
import ui from '../site/ui.module.css';
import type { Link } from '../types';
import { clampColumns, columnOptions } from './clampInt';
import { imageField, linkField } from './fields';
import css from './Gallery.module.css';
import { EditorHint, Section } from './Section';

export interface GalleryProps {
  images: { image: string; alt: string; link?: Link }[];
  columns: number;
}

export const Gallery: ComponentConfig<GalleryProps> = {
  label: 'Bộ ảnh',
  fields: {
    images: {
      type: 'array',
      label: 'Ảnh',
      arrayFields: {
        image: imageField('Ảnh'),
        alt: { type: 'text', label: 'Mô tả ảnh' },
        link: linkField('Link khi bấm vào ảnh'),
      },
      defaultItemProps: { image: '/samples/trang-tri-1.svg', alt: '' },
      getItemSummary: (item, i) => item.alt || `Ảnh ${(i ?? 0) + 1}`,
    },
    columns: { type: 'select', label: 'Số cột', options: columnOptions },
  },
  defaultProps: {
    images: [1, 2, 3].map((n) => ({ image: `/samples/trang-tri-${n}.svg`, alt: `Góc trang trí ${n}` })),
    columns: 3,
  },
  render: ({ images = [], columns }) => {
    if (!images.length) return <EditorHint>Thêm ảnh ở bảng bên phải</EditorHint>;
    const cols = clampColumns(columns, 3);
    return (
      <Section>
        <div className={ui.grid} data-cols={cols} style={{ '--cols': cols } as CSSProperties}>
          {images.map((item, i) => (
            <SmartLink key={i} link={item.link} className={css.item}>
              <SiteImage src={item.image} alt={item.alt} className={css.image} />
            </SmartLink>
          ))}
        </div>
      </Section>
    );
  },
};
