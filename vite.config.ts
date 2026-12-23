import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Các trang nạp riêng dùng những thư viện này; gom sẵn để lần mở đầu tiên không bị tải lại giữa chừng.
  optimizeDeps: {
    include: ['antd', 'antd/locale/vi_VN', '@ant-design/icons/*', '@puckeditor/core', '@tanstack/react-query', 'msw', 'msw/browser', 'msw/http'],
  },
  test: {
    environment: 'jsdom',
    setupFiles: 'src/test/setup.ts',
    include: ['src/**/*.test.{ts,tsx}'],
    env: { VITE_API_URL: 'http://localhost' },
    testTimeout: 40000,
  },
});
