import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  workers: 3,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4173',
    // Dùng Edge có sẵn trên Windows. Máy không có Edge: đặt E2E_CHANNEL=chrome.
    channel: process.env.E2E_CHANNEL ?? 'msedge',
    locale: 'vi-VN',
    viewport: { width: 1366, height: 768 },
    trace: 'retain-on-failure',
  },
  // Chạy trên bản build, để kiểm luôn API giả hoạt động ở bản đem đi demo.
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    timeout: 60_000,
  },
});
