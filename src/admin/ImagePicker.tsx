import PictureOutlined from '@ant-design/icons/PictureOutlined';
import { Button, Flex, Image, Input, Modal, Space, Spin } from 'antd';
import { useState } from 'react';
import { useMedia } from '../api/site';

interface Props {
  id?: string;
  value?: string;
  onChange?: (url: string) => void;
}

/** Chọn ảnh từ thư viện mẫu hoặc dán địa chỉ ảnh. */
export function ImagePicker({ id, value = '', onChange }: Props) {
  const [open, setOpen] = useState(false);
  const media = useMedia();
  return (
    <Flex vertical gap={8}>
      {value && (
        <Image
          src={value}
          alt="Ảnh đã chọn"
          height={96}
          style={{ objectFit: 'contain' }}
          fallback="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='96'%3E%3Crect width='160' height='96' fill='%23eee'/%3E%3Ctext x='80' y='52' text-anchor='middle' font-size='12' fill='%23888'%3EẢnh hỏng%3C/text%3E%3C/svg%3E"
        />
      )}
      <Space.Compact block>
        <Input id={id} value={value} placeholder="Dán địa chỉ ảnh" allowClear onChange={(e) => onChange?.(e.target.value.trim())} />
        <Button icon={<PictureOutlined />} onClick={() => setOpen(true)}>
          Chọn ảnh
        </Button>
      </Space.Compact>
      <Modal title="Thư viện ảnh" open={open} onCancel={() => setOpen(false)} footer={null} width={720}>
        {media.isError && <Button onClick={() => media.refetch()}>Không tải được ảnh. Thử lại</Button>}
        {media.isPending && <Spin />}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12 }}>
          {media.data?.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                onChange?.(m.url);
                setOpen(false);
              }}
              style={{
                border: m.url === value ? '2px solid #8a5a3c' : '1px solid #ddd',
                borderRadius: 8, padding: 6, background: '#fff', cursor: 'pointer',
              }}
            >
              <img src={m.url} alt="" style={{ width: '100%', height: 90, objectFit: 'cover', borderRadius: 4 }} />
              <div>{m.name}</div>
            </button>
          ))}
        </div>
      </Modal>
    </Flex>
  );
}
