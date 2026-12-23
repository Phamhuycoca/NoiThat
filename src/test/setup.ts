import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, beforeEach, vi } from 'vitest';
import { server } from './server';

// Lần nạp antd đầu tiên mất nhiều giây; test nhanh vẫn trả lời ngay khi có kết quả.
configure({ asyncUtilTimeout: 20000 });

// jsdom chưa có các API trình duyệt mà antd cần.
vi.stubGlobal('matchMedia', (query: string) => ({
  matches: false, media: query, onchange: null,
  addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false,
}));
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
Element.prototype.scrollIntoView ??= () => {};
window.scrollTo = () => {};
// Tính kiểu dáng thật với toàn bộ CSS của antd làm mỗi truy vấn chậm hàng chục lần; test chỉ cần kiểu gắn trực tiếp.
window.getComputedStyle = (el) => (el as HTMLElement).style ?? document.createElement('div').style;

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  server.resetHandlers();
  vi.restoreAllMocks();
});
afterAll(() => server.close());
