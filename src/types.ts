import type { Data } from '@puckeditor/core';

export type PuckData = Data;

export type InternalLinkType = 'product' | 'category' | 'page';
export type Link =
  | { type: InternalLinkType; id: string; newTab?: boolean }
  | { type: 'url'; url: string; newTab?: boolean };

export interface Category {
  id: string;
  name: string;
  slug: string;
  image: string;
  order: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  categoryId: string;
  price: number;
  salePrice: number | null;
  images: string[];
  shortDescription: string;
  description: string;
  material: string;
  dimensions: string;
  visible: boolean;
  createdAt: string;
  updatedAt: string;
}

export type PageStatus = 'draft' | 'published' | 'changed';

export interface Page {
  id: string;
  title: string;
  slug: string;
  isHome: boolean;
  draft: PuckData;
  published: PuckData | null;
  publishedAt: string | null;
  updatedAt: string;
}
export type PageDetail = Page & { status: PageStatus };
export type PageSummary = Omit<PageDetail, 'draft' | 'published'>;

export interface PublicPage {
  id: string;
  title: string;
  slug: string;
  content: PuckData;
}

export interface MenuItem {
  label: string;
  link: Link;
}

export interface Site {
  companyName: string;
  logo: string;
  phone: string;
  address: string;
  headerMenu: MenuItem[];
  footerLinks: MenuItem[];
}

export interface MediaItem {
  id: string;
  url: string;
  name: string;
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
