import { type OnAction, Puck } from '@puckeditor/core';
import '@puckeditor/core/puck.css';
import { Button, Flex, Modal, Result, Spin } from 'antd';
import { useEffect, useState } from 'react';
import { Link, useBlocker, useParams } from 'react-router';
import { usePage } from '../../api/pages';
import { puckConfig } from '../../blocks/config';
import { RenderModeProvider } from '../../site/RenderMode';
import type { PageDetail } from '../../types';
import { BuilderContext, BuilderHeader } from './BuilderHeader';
import { dictionary } from './dictionary';
import { useDraft } from './useDraft';

const viewports = [
  { width: 1280, height: 'auto' as const, label: 'Máy tính', icon: 'Monitor' as const },
  { width: 768, height: 'auto' as const, label: 'Tablet', icon: 'Tablet' as const },
  { width: 390, height: 'auto' as const, label: 'Điện thoại', icon: 'Smartphone' as const },
];
const overrides = { headerActions: () => <BuilderHeader /> };

/** Những thao tác này chỉ đổi giao diện trình dựng, không đổi nội dung trang. */
const UI_ACTIONS = new Set(['setUi', 'registerZone', 'unregisterZone']);

function Builder({ page }: { page: PageDetail }) {
  // Puck tự giữ nội dung đang sửa; tải lại dữ liệu không được ghi đè lên nó.
  const [initial] = useState(page.draft);
  const draft = useDraft(page);
  const blocker = useBlocker(({ currentLocation, nextLocation }) => draft.dirty && currentLocation.pathname !== nextLocation.pathname);

  useEffect(() => {
    if (!draft.dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [draft.dirty]);

  const onAction: OnAction = (action, state) => {
    if (!UI_ACTIONS.has(action.type)) draft.change(state.data);
  };

  return (
    <BuilderContext.Provider value={{ page, draft }}>
      <RenderModeProvider value="edit">
        <Puck
          config={puckConfig}
          data={initial}
          onAction={onAction}
          headerTitle={page.title}
          headerPath={page.isHome ? '/' : `/${page.slug}`}
          overrides={overrides}
          viewports={viewports}
          dictionary={dictionary}
        />
      </RenderModeProvider>
      <Modal
        open={blocker.state === 'blocked'}
        title="Bạn có thay đổi chưa lưu. Rời trang?"
        okText="Rời trang"
        cancelText="Ở lại"
        okButtonProps={{ danger: true }}
        onOk={() => blocker.proceed?.()}
        onCancel={() => blocker.reset?.()}
      >
        Những gì bạn sửa từ lần lưu gần nhất sẽ mất.
      </Modal>
    </BuilderContext.Provider>
  );
}

export function BuilderPage() {
  const { id = '' } = useParams();
  const query = usePage(id);

  // Đợi bản mới nhất từ máy chủ: bộ đệm có thể còn giữ bản nháp cũ hơn.
  if (query.data && query.isFetchedAfterMount) return <Builder key={id} page={query.data} />;
  if (query.isError && !query.isFetching) {
    return (
      <Result
        status="warning"
        title={query.error.message}
        extra={[
          <Button key="retry" onClick={() => void query.refetch()}>Thử lại</Button>,
          <Link key="back" to="/admin/pages">Về danh sách trang</Link>,
        ]}
      />
    );
  }
  return (
    <Flex justify="center" align="center" style={{ height: '100vh' }}>
      <Spin size="large" />
    </Flex>
  );
}
