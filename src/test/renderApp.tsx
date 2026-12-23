import { QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { createQueryClient } from '../api/query';
import { routes } from '../router';

/** Mở ứng dụng thật ở một đường dẫn. */
export function renderApp(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const view = render(
    <QueryClientProvider client={createQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return { ...view, router, user: userEvent.setup({ pointerEventsCheck: 0 }) };
}

/** Dựng riêng một phần giao diện, vẫn có router và bộ đệm dữ liệu. */
export function renderUi(ui: ReactNode) {
  const router = createMemoryRouter([{ path: '*', element: ui }]);
  const client = createQueryClient();
  const view = render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return { ...view, router, client, user: userEvent.setup({ pointerEventsCheck: 0 }) };
}
