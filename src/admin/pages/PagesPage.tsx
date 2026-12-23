import MoreOutlined from '@ant-design/icons/MoreOutlined';
import PlusOutlined from '@ant-design/icons/PlusOutlined';
import { App, Button, Dropdown, type MenuProps, Space, Table, Tag } from 'antd';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { type PageAction, useDeletePage, usePageAction, usePages } from '../../api/pages';
import type { PageSummary } from '../../types';
import { LoadError } from '../LoadError';
import { PageHeader } from '../PageHeader';
import { PageSettingsModal } from './PageSettingsModal';
import { StatusTag } from './StatusTag';

const DONE: Partial<Record<PageAction, string>> = {
  unpublish: 'Đã gỡ trang khỏi website',
  home: 'Đã đổi trang chủ',
  duplicate: 'Đã tạo bản sao',
};

export function PagesPage() {
  const navigate = useNavigate();
  const { modal, message } = App.useApp();
  const pages = usePages();
  const action = usePageAction();
  const remove = useDeletePage();
  const [editing, setEditing] = useState<PageSummary | 'new' | null>(null);

  const fail = (e: Error) => void message.error(e.message);
  const run = (page: PageSummary, name: PageAction) =>
    action.mutateAsync({ id: page.id, action: name }).then(() => void message.success(DONE[name]), fail);

  const confirm = (title: string, content: string, okText: string, onOk: () => Promise<unknown>) =>
    modal.confirm({ title, content, okText, okButtonProps: { danger: true }, onOk });

  const menu = (page: PageSummary): MenuProps => ({
    items: [
      { key: 'settings', label: 'Cài đặt trang', onClick: () => setEditing(page) },
      {
        key: 'view',
        label: 'Xem trên website',
        disabled: page.status === 'draft',
        onClick: () => void window.open(page.isHome ? '/' : `/${page.slug}`, '_blank'),
      },
      { key: 'duplicate', label: 'Nhân bản', onClick: () => void run(page, 'duplicate') },
      {
        key: 'home',
        label: 'Đặt làm trang chủ',
        disabled: page.isHome || page.status === 'draft',
        onClick: () => void run(page, 'home'),
      },
      { type: 'divider' },
      {
        key: 'unpublish',
        label: 'Gỡ xuất bản',
        disabled: page.isHome || page.status === 'draft',
        onClick: () =>
          void confirm(`Gỡ "${page.title}" khỏi website?`, 'Khách sẽ không xem được trang này nữa. Nội dung nháp vẫn giữ nguyên.', 'Gỡ trang', () =>
            run(page, 'unpublish'),
          ),
      },
      {
        key: 'delete',
        label: 'Xóa',
        danger: true,
        disabled: page.isHome,
        onClick: () =>
          void confirm(`Xóa trang "${page.title}"?`, 'Cả bản nháp và bản đã xuất bản đều bị xóa. Không thể hoàn tác.', 'Xóa trang', () =>
            remove.mutateAsync(page.id).catch(fail),
          ),
      },
    ],
  });

  return (
    <>
      <PageHeader title="Trang">
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setEditing('new')}>
          Tạo trang
        </Button>
      </PageHeader>
      <LoadError error={pages.error} onRetry={pages.refetch} />
      <Table<PageSummary>
        rowKey="id"
        loading={pages.isFetching}
        dataSource={pages.data}
        pagination={false}
        scroll={{ x: 760 }}
        columns={[
          {
            title: 'Tên trang',
            render: (_, p) => (
              <Space>
                <Link to={`/admin/pages/${p.id}/edit`}>{p.title}</Link>
                {p.isHome && <Tag color="blue">Trang chủ</Tag>}
              </Space>
            ),
          },
          { title: 'Đường dẫn', render: (_, p) => (p.isHome ? '/' : `/${p.slug}`) },
          { title: 'Trạng thái', width: 220, render: (_, p) => <StatusTag status={p.status} /> },
          {
            title: 'Sửa lần cuối',
            width: 170,
            render: (_, p) => new Date(p.updatedAt).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }),
          },
          {
            title: '',
            width: 170,
            render: (_, p) => (
              <Space>
                <Button size="small" onClick={() => navigate(`/admin/pages/${p.id}/edit`)}>
                  Dựng trang
                </Button>
                <Dropdown menu={menu(p)} trigger={['click']}>
                  <Button size="small" icon={<MoreOutlined />} aria-label="Thao tác khác" />
                </Dropdown>
              </Space>
            ),
          },
        ]}
      />
      {editing && (
        <PageSettingsModal
          page={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
          onSaved={editing === 'new' ? (p) => navigate(`/admin/pages/${p.id}/edit`) : undefined}
        />
      )}
    </>
  );
}
