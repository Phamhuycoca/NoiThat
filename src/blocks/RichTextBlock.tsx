import type { ComponentConfig, RichText as RichTextValue } from '@puckeditor/core';
import css from './RichTextBlock.module.css';
import { Section } from './Section';

export interface RichTextProps {
  content: RichTextValue;
}

export const RichTextBlock: ComponentConfig<RichTextProps> = {
  label: 'Đoạn văn',
  fields: { content: { type: 'richtext', label: 'Nội dung' } },
  defaultProps: { content: '<p>Viết nội dung ở đây.</p>' },
  render: ({ content }) => (
    <Section>
      <div className={css.text}>{content}</div>
    </Section>
  ),
};
