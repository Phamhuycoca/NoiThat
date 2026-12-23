import { Navigate, type RouteObject } from 'react-router';

export const routes: RouteObject[] = [
  {
    path: '/admin',
    lazy: async () => ({ Component: (await import('./admin/AdminRoot')).AdminRoot }),
    children: [
      { index: true, element: <Navigate to="/admin/pages" replace /> },
      {
        lazy: async () => ({ Component: (await import('./admin/AdminLayout')).AdminLayout }),
        children: [
          {
            path: 'products',
            lazy: async () => ({ Component: (await import('./admin/products/ProductsPage')).ProductsPage }),
          },
          {
            path: 'categories',
            lazy: async () => ({ Component: (await import('./admin/categories/CategoriesPage')).CategoriesPage }),
          },
        ],
      },
    ],
  },
];
