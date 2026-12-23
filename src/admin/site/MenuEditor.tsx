import ArrowDownOutlined from '@ant-design/icons/ArrowDownOutlined';
import ArrowUpOutlined from '@ant-design/icons/ArrowUpOutlined';
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import PlusOutlined from '@ant-design/icons/PlusOutlined';
import { Button, Card, Flex, Form, Input, Space } from 'antd';
import { LinkInput } from '../../blocks/fields/LinkField';
import type { Link } from '../../types';

/** Form.Item tự truyền value và onChange vào đây. */
function LinkControl({ value, onChange }: { value?: Link; onChange?: (link: Link | undefined) => void }) {
  return <LinkInput value={value} onChange={(link) => onChange?.(link)} />;
}

/** Danh sách mục menu: tên, link, đổi thứ tự. Đặt trong Form của antd, `name` là tên trường. */
export function MenuEditor({ name, title }: { name: string; title: string }) {
  return (
    <Card title={title} role="region" aria-label={title}>
      <Form.List name={name}>
        {(fields, { add, remove, move }, { errors }) => (
          <Flex vertical gap={16}>
            {fields.map((field, i) => (
              <Flex
                key={field.key}
                role="group"
                aria-label={`Mục ${i + 1}`}
                gap={16}
                align="start"
                wrap
                style={{ paddingBottom: 16, borderBottom: '1px solid #f0f0f0' }}
              >
                <Form.Item
                  name={[field.name, 'label']}
                  style={{ flex: '1 1 180px', margin: 0 }}
                  rules={[{ required: true, whitespace: true, message: 'Vui lòng nhập tên mục' }]}
                >
                  <Input aria-label="Tên mục" placeholder="Tên mục" />
                </Form.Item>
                <Form.Item
                  name={[field.name, 'link']}
                  style={{ flex: '2 1 260px', margin: 0 }}
                  rules={[{ required: true, message: 'Vui lòng chọn link' }]}
                >
                  <LinkControl />
                </Form.Item>
                <Space.Compact>
                  <Button icon={<ArrowUpOutlined />} aria-label="Lên" disabled={i === 0} onClick={() => move(i, i - 1)} />
                  <Button icon={<ArrowDownOutlined />} aria-label="Xuống" disabled={i === fields.length - 1} onClick={() => move(i, i + 1)} />
                  <Button danger icon={<DeleteOutlined />} aria-label="Xóa mục" onClick={() => remove(field.name)} />
                </Space.Compact>
              </Flex>
            ))}
            <Form.ErrorList errors={errors} />
            <Button icon={<PlusOutlined />} onClick={() => add({ label: '' })}>
              Thêm mục
            </Button>
          </Flex>
        )}
      </Form.List>
    </Card>
  );
}
