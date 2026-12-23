import { useQuery } from '@tanstack/react-query';
import { fireEvent, render as renderPlain, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { ApiError } from '../api/client';
import { renderUi } from '../test/renderApp';
import { DataState } from './DataState';
import { SiteImage } from './SiteImage';

function Demo({ load }: { load: () => Promise<string[]> }) {
  const query = useQuery({ queryKey: ['demo'], queryFn: load });
  return (
    <DataState query={query} isEmpty={(d) => d.length === 0} emptyText="Chưa có sản phẩm">
      {(d) => <p>{d.join(', ')}</p>}
    </DataState>
  );
}

it('đang tải rồi trống', async () => {
  renderUi(<Demo load={async () => []} />);
  expect(screen.getByRole('status')).toBeInTheDocument();
  expect(await screen.findByText('Chưa có sản phẩm')).toBeInTheDocument();
  expect(screen.queryByRole('status')).toBeNull();
});

it('lỗi thì thử lại được', async () => {
  let calls = 0;
  const { user } = renderUi(
    <Demo
      load={async () => {
        if (calls++ === 0) throw new ApiError(500, 'X', 'Hỏng');
        return ['Sofa'];
      }}
    />,
  );
  await user.click(await screen.findByRole('button', { name: 'Thử lại' }));
  expect(await screen.findByText('Sofa')).toBeInTheDocument();
});

it('ảnh hỏng hoặc trống hiện khung thay thế, đổi ảnh thì thử lại', () => {
  const { container, rerender } = renderPlain(<SiteImage src="/hong.jpg" alt="Sofa" />);
  fireEvent.error(container.querySelector('img')!);
  expect(container.querySelector('img')).toBeNull();
  expect(screen.getByRole('img', { name: 'Sofa' })).toBeInTheDocument();
  rerender(<SiteImage src="/tot.jpg" alt="Sofa" />);
  expect(container.querySelector('img')).toHaveAttribute('src', '/tot.jpg');
  rerender(<SiteImage src="" alt="Sofa" />);
  expect(container.querySelector('img')).toBeNull();
});
