import type { ReactNode } from 'react';
import { SiteImage } from '../site/SiteImage';
import css from './Split.module.css';

export type ImageSide = 'left' | 'right';

export const imageSideOptions = [
  { label: 'Bên trái', value: 'left' },
  { label: 'Bên phải', value: 'right' },
];

/** Bố cục ảnh một bên, nội dung một bên. */
export function Split({ image, alt, side, children }: { image: string; alt: string; side: ImageSide; children: ReactNode }) {
  return (
    <div className={`${css.split} ${side === 'right' ? css.right : ''}`}>
      <div className={css.media}>
        <SiteImage src={image} alt={alt} className={css.image} />
      </div>
      <div className={css.body}>{children}</div>
    </div>
  );
}
