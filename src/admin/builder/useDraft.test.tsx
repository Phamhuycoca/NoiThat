import { QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, screen, waitFor } from '@testing-library/react';
import { App } from 'antd';
import { http, HttpResponse } from 'msw/http';
import type { ReactNode } from 'react';
import { expect, it, vi } from 'vitest';
import { api } from '../../api/client';
import { createQueryClient } from '../../api/query';
import { readDb } from '../../mocks/db';
import { server } from '../../test/server';
import type { PageDetail, PuckData } from '../../types';
import { useDraft } from './useDraft';

const body = (label: string): PuckData => ({ root: { props: {} }, content: [{ type: 'Button', props: { id: 'b', label } }] });
const saved = () => readDb().pages.find((p) => p.id === 'page-about')!;

async function setup() {
  const page = await api<PageDetail>('/pages/page-about');
  const client = createQueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>
      <App>{children}</App>
    </QueryClientProvider>
  );
  return renderHook(() => useDraft(page), { wrapper }).result;
}
/** Giữ lại các lệnh lưu cho tới khi gọi release(). */
function holdSaves() {
  const bodies: PuckData[] = [];
  let release = () => {};
  const gate = new Promise<void>((r) => (release = r));
  server.use(
    http.patch('*/api/pages/:id', async ({ request }) => {
      bodies.push(((await request.clone().json()) as { draft: PuckData }).draft);
      await gate;
    }),
  );
  return { bodies, release: () => release() };
}

it('sửa thì báo chưa lưu, lưu xong thì hết; dữ liệu giống hệt thì không tính là sửa', async () => {
  const draft = await setup();
  act(() => draft.current.change(structuredClone(saved().draft)));
  expect(draft.current.dirty).toBe(false);
  act(() => draft.current.change(body('một')));
  expect(draft.current.dirty).toBe(true);
  await act(async () => expect(await draft.current.save()).toBe(true));
  expect(draft.current.dirty).toBe(false);
  expect(saved().draft).toEqual(body('một'));
});

it('sửa tiếp trong lúc đang lưu thì vẫn còn là chưa lưu', async () => {
  const draft = await setup();
  const hold = holdSaves();
  act(() => draft.current.change(body('một')));
  let saving!: Promise<boolean>;
  act(() => void (saving = draft.current.save()));
  await waitFor(() => expect(hold.bodies).toHaveLength(1));
  expect(draft.current.saving).toBe(true);
  act(() => draft.current.change(body('hai')));
  hold.release();
  await act(async () => expect(await saving).toBe(true));
  expect(draft.current.dirty).toBe(true);
  await act(async () => void (await draft.current.save()));
  expect(saved().draft).toEqual(body('hai'));
  expect(draft.current.dirty).toBe(false);
});

it('bấm lưu hai lần liên tiếp không gửi song song', async () => {
  const draft = await setup();
  const hold = holdSaves();
  act(() => draft.current.change(body('một')));
  let both!: Promise<boolean[]>;
  act(() => void (both = Promise.all([draft.current.save(), draft.current.save()])));
  await waitFor(() => expect(hold.bodies).toHaveLength(1));
  hold.release();
  await act(async () => expect(await both).toEqual([true, true]));
  expect(hold.bodies).toHaveLength(1);
});

it('lưu lỗi thì báo, giữ trạng thái chưa lưu và không xuất bản', async () => {
  const draft = await setup();
  const publish = vi.fn();
  server.use(
    http.patch('*/api/pages/:id', () => HttpResponse.json({ code: 'NOT_FOUND', message: 'Không tìm thấy dữ liệu' }, { status: 404 })),
    http.post('*/api/pages/:id/publish', () => void publish()),
  );
  act(() => draft.current.change(body('một')));
  await act(async () => expect(await draft.current.publish()).toBe(false));
  expect(draft.current.dirty).toBe(true);
  expect(draft.current.saving).toBe(false);
  expect(publish).not.toHaveBeenCalled();
  expect(await screen.findByText(/Không tìm thấy dữ liệu/)).toBeInTheDocument();
});

it('xuất bản đưa nội dung vừa sửa lên website', async () => {
  const draft = await setup();
  act(() => draft.current.change(body('mới')));
  await act(async () => expect(await draft.current.publish()).toBe(true));
  expect(saved().published).toEqual(body('mới'));
  expect(draft.current.dirty).toBe(false);
});
