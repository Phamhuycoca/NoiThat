import AppstoreOutlined from '@ant-design/icons/AppstoreOutlined';
import ExportOutlined from '@ant-design/icons/ExportOutlined';
import FileTextOutlined from '@ant-design/icons/FileTextOutlined';
import SettingOutlined from '@ant-design/icons/SettingOutlined';
import ShoppingOutlined from '@ant-design/icons/ShoppingOutlined';
import UndoOutlined from '@ant-design/icons/UndoOutlined';
import { App, Button, Flex, Layout, Menu, Typography } from 'antd';
import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import { USE_MOCK } from '../api/client';
import { useResetData } from '../api/site';

const items = [
  { key: '/admin/pages', icon: <FileTextOutlined />, label: <Link to="/admin/pages">Trang</Link> },
  { key: '/admin/products', icon: <ShoppingOutlined />, label: <Link to="/admin/products">Sản phẩm</Link> },
  { key: '/admin/categories', icon: <AppstoreOutlined />, label: <Link to="/admin/categories">Danh mục</Link> },
  { key: '/admin/site', icon: <SettingOutlined />, label: <Link to="/admin/site">Thông tin website</Link> },
];

export function AdminLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { modal, message } = App.useApp();
  const reset = useResetData();

  const confirmReset = () =>
    modal.confirm({
      title: 'Khôi phục dữ liệu mẫu?',
      content: 'Mọi trang, sản phẩm và danh mục bạn đã thêm hoặc sửa sẽ mất. Không thể hoàn tác.',
      okText: 'Khôi phục',
      okButtonProps: { danger: true },
      onOk: () =>
        reset.mutateAsync().then(
          () => {
            // Form đang mở còn giữ dữ liệu cũ, bấm Lưu sẽ ghi đè lên dữ liệu vừa khôi phục.
            void navigate('/admin/pages');
            void message.success('Đã khôi phục dữ liệu mẫu');
          },
          (e: Error) => void message.error(e.message),
        ),
    });

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Layout.Sider theme="light" width={232} breakpoint="lg" collapsedWidth={0}>
        <Flex vertical justify="space-between" style={{ height: '100vh', position: 'sticky', top: 0 }}>
          <div>
            <Typography.Title level={4} style={{ margin: 0, padding: 20 }}>
              Quản trị nội thất
            </Typography.Title>
            <Menu mode="inline" items={items} selectedKeys={items.map((i) => i.key).filter((k) => pathname.startsWith(k))} />
          </div>
          <Flex vertical gap={8} style={{ padding: 16 }}>
            <Button icon={<ExportOutlined />} href="/" target="_blank">
              Xem website
            </Button>
            {USE_MOCK && (
              <Button type="text" icon={<UndoOutlined />} onClick={confirmReset}>
                Khôi phục dữ liệu mẫu
              </Button>
            )}
          </Flex>
        </Flex>
      </Layout.Sider>
      <Layout.Content style={{ padding: 24, minWidth: 0 }}>
        <Outlet />
      </Layout.Content>
    </Layout>
  );
}
