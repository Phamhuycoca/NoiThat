import { App, Button, Space, Tag } from 'antd';
import { createContext, useContext, useState } from 'react';
import { useNavigate } from 'react-router';
import type { PageDetail } from '../../types';
import { PageSettingsModal } from '../pages/PageSettingsModal';
import { StatusTag } from '../pages/StatusTag';
import type { Draft } from './useDraft';

/** Puck dựng lại phần đầu trang nếu component đổi, nên dữ liệu đi qua context thay vì qua props. */
export const BuilderContext = createContext<{ page: PageDetail; draft: Draft } | null>(null);

export function BuilderHeader() {
  const { page, draft } = useContext(BuilderContext)!;
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [settings, setSettings] = useState(false);

  const save = async () => {
    if (await draft.save()) void message.success('Đã lưu nháp');
  };
  const publish = async () => {
    if (await draft.publish()) void message.success('Đã xuất bản, website đã cập nhật');
  };
  const preview = async () => {
    // Mở tab ngay trong lúc bấm, nếu đợi lưu xong mới mở thì trình duyệt sẽ chặn.
    const tab = window.open('', '_blank');
    if (await draft.save()) tab?.location.replace(`/admin/preview/${page.id}`);
    else tab?.close();
  };

  return (
    <Space size={6} style={{ whiteSpace: 'nowrap' }}>
      {draft.dirty ? <Tag color="red">Chưa lưu</Tag> : <StatusTag status={page.status} />}
      <Button onClick={() => navigate('/admin/pages')}>Quay lại</Button>
      <Button onClick={() => setSettings(true)}>Cài đặt trang</Button>
      <Button onClick={() => void preview()}>Xem trước</Button>
      <Button disabled={!draft.dirty} loading={draft.saving} onClick={() => void save()}>
        Lưu nháp
      </Button>
      <Button type="primary" disabled={!draft.dirty && page.status === 'published'} loading={draft.saving} onClick={() => void publish()}>
        Xuất bản
      </Button>
      {settings && <PageSettingsModal page={page} onClose={() => setSettings(false)} />}
    </Space>
  );
}
