import { App, ConfigProvider } from 'antd';
import viVN from 'antd/locale/vi_VN';
import { Outlet } from 'react-router';

/** Nền chung của khu quản trị: tiếng Việt, màu sắc, thông báo. */
export function AdminRoot() {
  return (
    <ConfigProvider locale={viVN} theme={{ token: { colorPrimary: '#8a5a3c', colorLink: '#8a5a3c', borderRadius: 8 } }}>
      <App>
        <Outlet />
      </App>
    </ConfigProvider>
  );
}
