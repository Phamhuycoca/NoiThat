import type { ReactNode } from 'react';
import { useRenderMode } from '../site/RenderMode';
import ui from '../site/ui.module.css';
import css from './Section.module.css';

/** Khung chung: khoảng cách trên dưới, bề rộng tối đa và tiêu đề tùy chọn. */
export function Section({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className={css.section}>
      <div className={ui.container}>
        {title && <h2 className={css.title}>{title}</h2>}
        {children}
      </div>
    </section>
  );
}

/** Lời nhắc chỉ thấy trong trình dựng, khi khối chưa có gì để hiện. */
export function EditorHint({ children }: { children: ReactNode }) {
  if (useRenderMode() !== 'edit') return null;
  return (
    <Section>
      <div className={css.hint}>{children}</div>
    </Section>
  );
}
