import { catalogHandlers } from './catalog';
import { pageHandlers } from './pages';
import { siteHandlers } from './site';

export const handlers = [...catalogHandlers, ...pageHandlers, ...siteHandlers];
