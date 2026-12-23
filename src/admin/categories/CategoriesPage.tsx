import PlusOutlined from '@ant-design/icons/PlusOutlined';
import { App, Button, Form, Input, InputNumber, Modal, Space, Table } from 'antd';
import { useState } from 'react';
import { type CategoryInput, useCategories, useDeleteCategory, useSaveCategory } from '../../api/categories';
import type { Category } from '../../types';
import { ImagePicker } from '../ImagePicker';
import { LoadError } from '../LoadError';
import { PageHeader } from '../PageHeader';
import { applyApiError } from '../showError';
import { SlugInput } from '../SlugInput';

function CategoryForm({ category, nextOrder, onClose }: { category?: Category; nextOrder: number; onClose: () => void }) {
  const [form] = Form.useForm<CategoryInput>();
  const { message } = App.useApp();
  const save = useSaveCategory();
  const name = Form.useWatch('name', form);

  const submit = async (input: CategoryInput) => {
    try {
      await save.mutateAsync({ id: category?.id, input });
      void message.success('Đã lưu danh mục');
      onClose();
    } catch (e) {
      applyApiError(form, e, message);
    }
  };

  return (
    <Modal
      open
      title={category ? 'Sửa danh mục' : 'Thêm danh mục'}
      okText="Lưu"
      confirmLoading={save.isPending}
      onOk={() => form.submit()}
      onCancel={onClose}
      mask={{ closable: false }}
    >
      <Form form={form} layout="vertical" initialValues={category ?? { order: nextOrder }} onFinish={submit}>
        <Form.Item name="name" label="Tên danh mục" rules={[{ required: true, whitespace: true, message: 'Vui lòng nhập tên danh mục' }]}>
          <Input />
        </Form.Item>
        <Form.Item name="slug" label="Đường dẫn">
          <SlugInput source={name} prefix="/danh-muc/" />
        </Form.Item>
        <Form.Item name="image" label="Ảnh">
          <ImagePicker />
        </Form.Item>
        <Form.Item name="order" label="Thứ tự hiển thị">
          <InputNumber min={0} precision={0} />
        </Form.Item>
      </Form>
    </Modal>
  );
}

export function CategoriesPage() {
  const { modal, message } = App.useApp();
  const categories = useCategories();
  const remove = useDeleteCategory();
  const [editing, setEditing] = useState<Category | 'new' | null>(null);
  const nextOrder = Math.max(0, ...(categories.data ?? []).map((c) => c.order)) + 1;

  const confirmDelete = (c: Category) =>
    modal.confirm({
      title: `Xóa danh mục "${c.name}"?`,
      okText: 'Xóa danh mục',
      okButtonProps: { danger: true },
      onOk: () => remove.mutateAsync(c.id).then(undefined, (e: Error) => void message.error(e.message)),
    });

  return (
    <>
      <PageHeader title="Danh mục">
        <Button type="primary" icon={<PlusOutlined />} disabled={!categories.data} onClick={() => setEditing('new')}>
          Thêm danh mục
        </Button>
      </PageHeader>
      <LoadError error={categories.error} onRetry={categories.refetch} />
      <Table<Category>
        rowKey="id"
        loading={categories.isFetching}
        dataSource={categories.data}
        pagination={false}
        scroll={{ x: 600 }}
        columns={[
          {
            title: 'Ảnh',
            width: 88,
            render: (_, c) => c.image && <img src={c.image} alt="" width={64} height={48} style={{ objectFit: 'cover', borderRadius: 6 }} />,
          },
          { title: 'Tên', dataIndex: 'name' },
          { title: 'Đường dẫn', render: (_, c) => `/danh-muc/${c.slug}` },
          { title: 'Thứ tự', dataIndex: 'order', width: 90 },
          {
            title: '',
            width: 140,
            render: (_, c) => (
              <Space>
                <Button size="small" aria-label="Sửa" onClick={() => setEditing(c)}>
                  Sửa
                </Button>
                <Button size="small" danger aria-label="Xóa" onClick={() => confirmDelete(c)}>
                  Xóa
                </Button>
              </Space>
            ),
          },
        ]}
      />
      {editing && (
        <CategoryForm
          key={editing === 'new' ? 'new' : editing.id}
          category={editing === 'new' ? undefined : editing}
          nextOrder={nextOrder}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
