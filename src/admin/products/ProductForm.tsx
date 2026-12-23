import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import PlusOutlined from '@ant-design/icons/PlusOutlined';
import { App, Button, Drawer, Flex, Form, Input, InputNumber, Select, Switch } from 'antd';
import { useCategories } from '../../api/categories';
import { type ProductInput, useSaveProduct } from '../../api/products';
import { parseVnd } from '../../lib/money';
import type { Product } from '../../types';
import { ImagePicker } from '../ImagePicker';
import { applyApiError } from '../showError';
import { SlugInput } from '../SlugInput';

const moneyProps = {
  min: 0,
  precision: 0,
  controls: false,
  suffix: '₫',
  style: { width: '100%' },
  formatter: (v: string | number | undefined) => (v === undefined || v === '' ? '' : Number(v).toLocaleString('vi-VN')),
  parser: (v: string | undefined) => (parseVnd(v) ?? '') as unknown as number,
};

/** Form thêm hoặc sửa sản phẩm. Gắn `key` theo sản phẩm để mỗi lần mở là một form mới. */
export function ProductForm({ product, onClose }: { product?: Product; onClose: () => void }) {
  const [form] = Form.useForm<ProductInput>();
  const { message } = App.useApp();
  const categories = useCategories();
  const save = useSaveProduct();
  const name = Form.useWatch('name', form);

  const submit = async (values: ProductInput) => {
    try {
      await save.mutateAsync({ id: product?.id, input: { ...values, salePrice: values.salePrice ?? null } });
      void message.success('Đã lưu sản phẩm');
      onClose();
    } catch (e) {
      applyApiError(form, e, message);
    }
  };

  return (
    <Drawer
      open
      title={product ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}
      size={640}
      onClose={onClose}
      mask={{ closable: false }}
      extra={
        <Button type="primary" loading={save.isPending} onClick={() => form.submit()}>
          Lưu
        </Button>
      }
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={product ?? { visible: true, images: [''] }}
        onFinish={submit}
        scrollToFirstError
      >
        <Form.Item name="name" label="Tên sản phẩm" rules={[{ required: true, whitespace: true, message: 'Vui lòng nhập tên sản phẩm' }]}>
          <Input />
        </Form.Item>
        <Form.Item name="slug" label="Đường dẫn">
          <SlugInput source={name} prefix="/san-pham/" />
        </Form.Item>
        <Flex gap={16}>
          <Form.Item name="categoryId" label="Danh mục" style={{ flex: 1 }} rules={[{ required: true, message: 'Vui lòng chọn danh mục' }]}>
            <Select options={categories.data?.map((c) => ({ value: c.id, label: c.name }))} loading={categories.isPending} />
          </Form.Item>
          <Form.Item name="sku" label="Mã SKU" style={{ flex: 1 }}>
            <Input />
          </Form.Item>
        </Flex>
        <Flex gap={16}>
          <Form.Item name="price" label="Giá gốc" style={{ flex: 1 }} rules={[{ required: true, message: 'Vui lòng nhập giá' }]}>
            <InputNumber<number> {...moneyProps} />
          </Form.Item>
          <Form.Item name="salePrice" label="Giá khuyến mãi" style={{ flex: 1 }} extra="Để trống nếu không giảm giá">
            <InputNumber<number> {...moneyProps} />
          </Form.Item>
        </Flex>
        <Form.Item name="visible" label="Hiện trên website" valuePropName="checked">
          <Switch />
        </Form.Item>
        <Form.Item label="Ảnh sản phẩm">
          <Form.List name="images">
            {(fields, { add, remove }) => (
              <Flex vertical gap={12}>
                {fields.map((field) => (
                  <Flex key={field.key} gap={8} align="end">
                    <div style={{ flex: 1 }}>
                      <Form.Item name={field.name} noStyle>
                        <ImagePicker />
                      </Form.Item>
                    </div>
                    <Button icon={<DeleteOutlined />} aria-label="Bỏ ảnh" onClick={() => remove(field.name)} />
                  </Flex>
                ))}
                <Button icon={<PlusOutlined />} onClick={() => add('')}>
                  Thêm ảnh
                </Button>
              </Flex>
            )}
          </Form.List>
        </Form.Item>
        <Form.Item name="shortDescription" label="Mô tả ngắn">
          <Input.TextArea rows={2} />
        </Form.Item>
        <Form.Item name="description" label="Mô tả chi tiết">
          <Input.TextArea rows={5} />
        </Form.Item>
        <Flex gap={16}>
          <Form.Item name="material" label="Chất liệu" style={{ flex: 1 }}>
            <Input />
          </Form.Item>
          <Form.Item name="dimensions" label="Kích thước" style={{ flex: 1 }}>
            <Input />
          </Form.Item>
        </Flex>
      </Form>
    </Drawer>
  );
}
