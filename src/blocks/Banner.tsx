import type { ComponentConfig } from '@puckeditor/core';
import { SiteImage } from '../site/SiteImage';
import { SmartLink } from '../site/SmartLink';
import ui from '../site/ui.module.css';
import type { Link } from '../types';
import css from './Banner.module.css';
import { imageField, linkField } from './fields';

export interface BannerProps {
  image: string;
  title: string;
  description: string;
  buttonLabel: string;
  buttonLink?: Link;
  align: 'left' | 'center';
}

export const Banner: ComponentConfig<BannerProps> = {
  label: 'Banner',
  fields: {
    image: imageField('Ảnh nền'),
    title: { type: 'text', label: 'Tiêu đề' },
    description: { type: 'textarea', label: 'Mô tả' },
    buttonLabel: { type: 'text', label: 'Chữ trên nút (để trống nếu không cần nút)' },
    buttonLink: linkField('Link của nút'),
    align: {
      type: 'radio',
      label: 'Căn chữ',
      options: [
        { label: 'Trái', value: 'left' },
        { label: 'Giữa', value: 'center' },
      ],
    },
  },
  defaultProps: {
    image: '/samples/banner-1.svg',
    title: 'Tiêu đề banner',
    description: 'Viết một câu ngắn giới thiệu nội dung chính.',
    buttonLabel: 'Xem ngay',
    align: 'left',
  },
  render: ({ image, title, description, buttonLabel, buttonLink, align }) => (
    <section className={`${css.banner} ${align === 'center' ? css.center : ''}`}>
      <SiteImage src={image} alt="" className={css.image} />
      <div className={`${ui.container} ${css.content}`}>
        {title && <h1>{title}</h1>}
        {description && <p className={css.text}>{description}</p>}
        {buttonLabel && (
          <SmartLink link={buttonLink} className={ui.button}>
            {buttonLabel}
          </SmartLink>
        )}
      </div>
    </section>
  ),
};
