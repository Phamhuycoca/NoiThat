import { App, Button, Card, Flex, Form, Input, Spin } from 'antd';
import { useSaveSite, useSite } from '../../api/site';
import type { Site } from '../../types';
import { ImagePicker } from '../ImagePicker';
import { LoadError } from '../LoadError';
import { PageHeader } from '../PageHeader';
import { applyApiError } from '../showError';
import { MenuEditor } from './MenuEditor';

function SiteForm({ site }: { site: Site }) {
  const [form] = Form.useForm<Site>();
  const { message } = App.useApp();
  const save = useSaveSite();

  const submit = async (values: Site) => {
    try {
      await save.mutateAsync(values);
      void message.success('Đã lưu, website đã cập nhật');
    } catch (e) {
      applyApiError(form, e, message);
    }
  };

  return (
    <Form form={form} layout="vertical" initialValues={site} onFinish={submit} scrollToFirstError style={{ maxWidth: 920 }}>
      <PageHeader title="Thông tin website">
        <Button type="primary" loading={save.isPending} onClick={() => form.submit()}>
          Lưu
        </Button>
      </PageHeader>
      <Flex vertical gap={16}>
        <Card title="Công ty">
          <Form.Item name="companyName" label="Tên công ty" rules={[{ required: true, whitespace: true, message: 'Vui lòng nhập tên công ty' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="logo" label="Logo">
            <ImagePicker />
          </Form.Item>
          <Form.Item name="phone" label="Điện thoại" extra="Dùng cho nút gọi ở trang sản phẩm. Để trống thì không hiện nút.">
            <Input />
          </Form.Item>
          <Form.Item name="address" label="Địa chỉ">
            <Input />
          </Form.Item>
        </Card>
        <MenuEditor name="headerMenu" title="Menu đầu trang" />
        <MenuEditor name="footerLinks" title="Link chân trang" />
      </Flex>
    </Form>
  );
}

export function SitePage() {
  const site = useSite();
  if (site.data && site.isFetchedAfterMount) return <SiteForm site={site.data} />;
  return site.isError ? <LoadError error={site.error} onRetry={site.refetch} /> : <Spin />;
}
