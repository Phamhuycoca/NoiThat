import PlusOutlined from '@ant-design/icons/PlusOutlined';
import { App, Button, Flex, Input, Select, Space, Table, Tag, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { useCategories } from '../../api/categories';
import { useDeleteProduct, useProducts } from '../../api/products';
import { formatVnd } from '../../lib/money';
import { useDebounced } from '../../lib/useDebounced';
import type { Product } from '../../types';
import { LoadError } from '../LoadError';
import { PageHeader } from '../PageHeader';
import { ProductForm } from './ProductForm';

const PAGE_SIZE = 10;

export function ProductsPage() {
  const { modal, message } = App.useApp();
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<string>();
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Product | 'new' | null>(null);
  const q = useDebounced(search);
  const products = useProducts({ q, categoryId, page, pageSize: PAGE_SIZE }, { keepPrevious: true });
  const categories = useCategories();
  const remove = useDeleteProduct();

  // Xóa sản phẩm cuối của trang cuối thì lùi về trang trước.
  const beyondEnd = products.data && !products.isPlaceholderData && products.data.items.length === 0 && page > 1;
  useEffect(() => {
    if (beyondEnd) setPage((p) => p - 1);
  }, [beyondEnd]);

  const confirmDelete = (p: Product) =>
    modal.confirm({
      title: `Xóa "${p.name}"?`,
      content: 'Sản phẩm sẽ biến mất khỏi mọi trang đang dùng nó.',
      okText: 'Xóa sản phẩm',
      okButtonProps: { danger: true },
      onOk: () => remove.mutateAsync(p.id).then(undefined, (e: Error) => void message.error(e.message)),
    });

  return (
    <>
      <PageHeader title="Sản phẩm">
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setEditing('new')}>
          Thêm sản phẩm
        </Button>
      </PageHeader>
      <Flex gap={12} wrap style={{ marginBottom: 16 }}>
        <Input
          placeholder="Tìm theo tên hoặc mã"
          allowClear
          style={{ width: 280 }}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <Select
          placeholder="Tất cả danh mục"
          aria-label="Lọc theo danh mục"
          allowClear
          style={{ width: 200 }}
          value={categoryId}
          onChange={(v) => {
            setCategoryId(v);
            setPage(1);
          }}
          options={categories.data?.map((c) => ({ value: c.id, label: c.name }))}
        />
      </Flex>
      <LoadError error={products.error} onRetry={products.refetch} />
      <Table<Product>
        rowKey="id"
        loading={products.isFetching}
        dataSource={products.data?.items}
        scroll={{ x: 800 }}
        pagination={{ current: page, pageSize: PAGE_SIZE, total: products.data?.total, onChange: setPage, showSizeChanger: false }}
        columns={[
          {
            title: 'Ảnh',
            width: 88,
            render: (_, p) =>
              p.images[0] && <img src={p.images[0]} alt="" width={64} height={48} style={{ objectFit: 'cover', borderRadius: 6 }} />,
          },
          { title: 'Tên', dataIndex: 'name' },
          { title: 'Mã SKU', dataIndex: 'sku', width: 120 },
          { title: 'Danh mục', width: 130, render: (_, p) => categories.data?.find((c) => c.id === p.categoryId)?.name },
          {
            title: 'Giá',
            width: 170,
            render: (_, p) =>
              p.salePrice === null ? (
                formatVnd(p.price)
              ) : (
                <Space orientation="vertical" size={0}>
                  <strong>{formatVnd(p.salePrice)}</strong>
                  <Typography.Text delete type="secondary">
                    {formatVnd(p.price)}
                  </Typography.Text>
                </Space>
              ),
          },
          { title: 'Hiển thị', width: 100, render: (_, p) => (p.visible ? <Tag color="green">Đang hiện</Tag> : <Tag>Đang ẩn</Tag>) },
          {
            title: '',
            width: 140,
            render: (_, p) => (
              <Space>
                <Button size="small" aria-label="Sửa" onClick={() => setEditing(p)}>
                  Sửa
                </Button>
                <Button size="small" danger aria-label="Xóa" onClick={() => confirmDelete(p)}>
                  Xóa
                </Button>
              </Space>
            ),
          },
        ]}
      />
      {editing && (
        <ProductForm
          key={editing === 'new' ? 'new' : editing.id}
          product={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
