import { App } from 'antd';
import { useRef, useState } from 'react';
import { usePageAction, useUpdatePage } from '../../api/pages';
import type { PageDetail, PuckData } from '../../types';

/** Theo dõi nội dung đang sửa, và chỉ coi là đã lưu khi đúng nội dung mới nhất đã tới máy chủ. */
export function useDraft(page: Pick<PageDetail, 'id' | 'draft'>) {
  const { message } = App.useApp();
  const update = useUpdatePage();
  const action = usePageAction();
  const latest = useRef(page.draft);
  const savedJson = useRef(JSON.stringify(page.draft));
  const running = useRef<Promise<boolean>>(undefined);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const refreshDirty = () => setDirty(JSON.stringify(latest.current) !== savedJson.current);

  const change = (data: PuckData) => {
    latest.current = data;
    refreshDirty();
  };

  async function send(): Promise<boolean> {
    const draft = latest.current;
    const json = JSON.stringify(draft);
    if (json === savedJson.current) return true;
    setSaving(true);
    try {
      await update.mutateAsync({ id: page.id, patch: { draft } });
      savedJson.current = json;
      return true;
    } catch (e) {
      void message.error(`Chưa lưu được. ${(e as Error).message}`);
      return false;
    } finally {
      setSaving(false);
      refreshDirty();
    }
  }

  /** Trong lúc đang lưu mà gọi tiếp thì dùng chung lần lưu đó. */
  const save = (): Promise<boolean> => {
    running.current ??= send().finally(() => (running.current = undefined));
    return running.current;
  };

  const publish = async (): Promise<boolean> => {
    // Lần lưu đang chạy có thể chưa gồm chỗ vừa sửa, nên đợi xong rồi lưu lại.
    if (running.current && !(await running.current)) return false;
    if (!(await save())) return false;
    try {
      await action.mutateAsync({ id: page.id, action: 'publish' });
      return true;
    } catch (e) {
      void message.error(`Chưa xuất bản được. ${(e as Error).message}`);
      return false;
    }
  };

  return { dirty, saving: saving || action.isPending, change, save, publish };
}

export type Draft = ReturnType<typeof useDraft>;
