/** Chỉ nhận http(s), tel, mailto, hoặc đường dẫn trong website bắt đầu bằng đúng một dấu "/". */
export function isSafeUrl(url: string): boolean {
  // Trình duyệt bỏ qua ký tự điều khiển và coi "\" như "/", nên từ chối trước.
  if (/[\u0000-\u001f\u007f\\]/.test(url)) return false;
  return /^(https?:\/\/[^/\s]|tel:.|mailto:.)/i.test(url) || /^\/(?!\/)/.test(url);
}
