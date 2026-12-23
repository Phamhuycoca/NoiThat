import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { renderUi } from '../test/renderApp';
import type { Link } from '../types';
import { type RenderMode, RenderModeProvider } from './RenderMode';
import { SmartLink } from './SmartLink';

const show = (link: Link | undefined, mode: RenderMode = 'live') =>
  renderUi(
    <RenderModeProvider value={mode}>
      <SmartLink link={link}>Xem</SmartLink>
    </RenderModeProvider>,
  );
const WARNING = 'Link hỏng: đích đã bị xóa hoặc chưa xuất bản';

it('link sản phẩm dẫn tới đường dẫn hiện tại của sản phẩm', async () => {
  show({ type: 'product', id: 'sp-sofa-3' });
  expect(await screen.findByRole('link', { name: 'Xem' })).toHaveAttribute('href', '/san-pham/sofa-hai-cho-hoi-an');
});

it('đích hỏng: website hiện chữ thường, trình dựng cảnh báo', async () => {
  const live = show({ type: 'page', id: 'page-new' });
  await vi_settled(live.client);
  expect(screen.queryByRole('link')).toBeNull();
  expect(screen.getByText('Xem')).toBeInTheDocument();
  expect(screen.queryByText(WARNING)).toBeNull();
  live.unmount();

  show({ type: 'page', id: 'page-new' }, 'edit');
  expect(await screen.findByText(WARNING)).toBeInTheDocument();
});

it('bấm link trong trình dựng không rời trang', async () => {
  const { user, router } = show({ type: 'product', id: 'sp-sofa-3' }, 'edit');
  await user.click(await screen.findByRole('link', { name: 'Xem' }));
  expect(router.state.location.pathname).toBe('/');
});

it('bấm link trên website thì chuyển trang', async () => {
  const { user, router } = show({ type: 'product', id: 'sp-sofa-3' });
  await user.click(await screen.findByRole('link', { name: 'Xem' }));
  expect(router.state.location.pathname).toBe('/san-pham/sofa-hai-cho-hoi-an');
});

it('URL nguy hiểm không thành link', () => {
  show({ type: 'url', url: 'javascript:alert(1)' });
  expect(screen.queryByRole('link')).toBeNull();
});

it('mở tab mới an toàn', () => {
  show({ type: 'url', url: 'https://a.vn', newTab: true });
  const a = screen.getByRole('link');
  expect(a).toHaveAttribute('target', '_blank');
  expect(a).toHaveAttribute('rel', 'noopener noreferrer');
});

it('không có link thì chỉ là chữ, không cảnh báo', () => {
  show(undefined, 'edit');
  expect(screen.queryByRole('link')).toBeNull();
  expect(screen.queryByText(WARNING)).toBeNull();
});

async function vi_settled(client: { isFetching: () => number }) {
  const { waitFor } = await import('@testing-library/react');
  await waitFor(() => expect(client.isFetching()).toBe(0));
}
