import type { ComponentConfig } from '@puckeditor/core';
import { SmartLink } from '../site/SmartLink';
import ui from '../site/ui.module.css';
import type { Link } from '../types';
import { imageField, linkField } from './fields';
import { Section } from './Section';
import { type ImageSide, imageSideOptions, Split } from './Split';
import css from './Split.module.css';

export interface ImageTextProps {
  image: string;
  imageSide: ImageSide;
  title: string;
  text: string;
  buttonLabel: string;
  buttonLink?: Link;
}

export const ImageText: ComponentConfig<ImageTextProps> = {
  label: 'Ảnh và chữ',
  fields: {
    image: imageField('Ảnh'),
    imageSide: { type: 'radio', label: 'Vị trí ảnh', options: imageSideOptions },
    title: { type: 'text', label: 'Tiêu đề' },
    text: { type: 'textarea', label: 'Đoạn chữ' },
    buttonLabel: { type: 'text', label: 'Chữ trên nút (để trống nếu không cần nút)' },
    buttonLink: linkField('Link của nút'),
  },
  defaultProps: {
    image: '/samples/ghe-2.svg',
    imageSide: 'left',
    title: 'Tiêu đề',
    text: 'Viết vài câu giới thiệu ở đây.',
    buttonLabel: '',
  },
  render: ({ image, imageSide, title, text, buttonLabel, buttonLink }) => (
    <Section>
      <Split image={image} alt={title} side={imageSide}>
        {title && <h2>{title}</h2>}
        {text && <p className={css.text}>{text}</p>}
        {buttonLabel && (
          <SmartLink link={buttonLink} className={ui.button}>
            {buttonLabel}
          </SmartLink>
        )}
      </Split>
    </Section>
  ),
};
