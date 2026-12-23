import type { FormInstance } from 'antd';
import type { MessageInstance } from 'antd/es/message/interface';
import { ApiError } from '../api/client';

/** Đưa lỗi của từng ô vào form; lỗi chung thì hiện thông báo. */
export function applyApiError(form: FormInstance, error: unknown, message: MessageInstance) {
  const fields = error instanceof ApiError ? Object.entries(error.fields ?? {}) : [];
  if (fields.length) form.setFields(fields.map(([name, text]) => ({ name, errors: [text] })));
  else void message.error(error instanceof Error ? error.message : 'Có lỗi xảy ra');
}
