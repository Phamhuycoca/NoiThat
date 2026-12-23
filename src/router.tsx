import { Navigate, type RouteObject } from 'react-router';
import { CategoryPage } from './site/CategoryPage';
import { NotFound } from './site/NotFound';
import { ProductPage } from './site/ProductPage';
import { SiteLayout } from './site/SiteLayout';

export const routes: RouteObject[] = [
  {
    path: '/admin',
    lazy: async () => ({ Component: (await import('./admin/AdminRoot')).AdminRoot }),
    children: [
      { index: true, element: <Navigate to="/admin/pages" replace /> },
      {
        path: 'pages/:id/edit',
        lazy: async () => ({ Component: (await import('./admin/builder/BuilderPage')).BuilderPage }),
      },
      {
        path: 'preview/:id',
        lazy: async () => ({ Component: (await import('./admin/PreviewPage')).PreviewPage }),
      },
      {
        lazy: async () => ({ Component: (await import('./admin/AdminLayout')).AdminLayout }),
        children: [
          {
            path: 'pages',
            lazy: async () => ({ Component: (await import('./admin/pages/PagesPage')).PagesPage }),
          },
          {
            path: 'products',
            lazy: async () => ({ Component: (await import('./admin/products/ProductsPage')).ProductsPage }),
          },
          {
            path: 'categories',
            lazy: async () => ({ Component: (await import('./admin/categories/CategoriesPage')).CategoriesPage }),
          },
          {
            path: 'site',
            lazy: async () => ({ Component: (await import('./admin/site/SitePage')).SitePage }),
          },
        ],
      },
    ],
  },
  {
    element: <SiteLayout />,
    children: [
      { index: true, lazy: async () => ({ Component: (await import('./site/DynamicPage')).HomePage }) },
      { path: ':slug', lazy: async () => ({ Component: (await import('./site/DynamicPage')).DynamicPage }) },
      { path: 'san-pham/:slug', element: <ProductPage /> },
      { path: 'danh-muc/:slug', element: <CategoryPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
];
