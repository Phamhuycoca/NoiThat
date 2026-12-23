const vnd = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });

export function formatVnd(n: number): string {
  return vnd.format(n);
}

/** Đọc số tiền VND từ chữ người dùng gõ hoặc dán; không có chữ số nào thì trả null. */
export function parseVnd(text: string | undefined): number | null {
  const digits = (text ?? '').replace(/\D/g, '');
  return digits ? Number(digits) : null;
}
