import { App, Form, Input, Modal } from 'antd';
import { useCreatePage, useUpdatePage } from '../../api/pages';
import type { PageDetail, PageSummary } from '../../types';
import { applyApiError } from '../showError';
import { SlugInput } from '../SlugInput';

interface Props {
  /** Không có trang nghĩa là đang tạo trang mới. */
  page?: PageSummary;
  onClose: () => void;
  onSaved?: (page: PageDetail) => void;
}

export function PageSettingsModal({ page, onClose, onSaved }: Props) {
  const [form] = Form.useForm<{ title: string; slug?: string }>();
  const { message } = App.useApp();
  const create = useCreatePage();
  const update = useUpdatePage();
  const title = Form.useWatch('title', form);

  const submit = async (values: { title: string; slug?: string }) => {
    try {
      const saved = page ? await update.mutateAsync({ id: page.id, patch: values }) : await create.mutateAsync(values);
      onClose();
      onSaved?.(saved);
    } catch (e) {
      applyApiError(form, e, message);
    }
  };

  return (
    <Modal
      open
      title={page ? 'Cài đặt trang' : 'Tạo trang'}
      okText={page ? 'Lưu' : 'Tạo'}
      confirmLoading={create.isPending || update.isPending}
      onOk={() => form.submit()}
      onCancel={onClose}
    >
      <Form form={form} layout="vertical" initialValues={page && { title: page.title, slug: page.slug }} onFinish={submit}>
        <Form.Item name="title" label="Tên trang" rules={[{ required: true, whitespace: true, message: 'Vui lòng nhập tên trang' }]}>
          <Input />
        </Form.Item>
        <Form.Item
          name="slug"
          label="Đường dẫn"
          extra={page && page.status !== 'draft' ? 'Có hiệu lực ngay, không cần xuất bản lại. Link trong website tự cập nhật.' : undefined}
        >
          <SlugInput source={title} />
        </Form.Item>
      </Form>
    </Modal>
  );
}
