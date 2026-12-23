import { Render } from '@puckeditor/core';
import { useParams } from 'react-router';
import { usePage } from '../api/pages';
import { puckConfig } from '../blocks/config';
import { DataState } from '../site/DataState';
import { RenderModeProvider } from '../site/RenderMode';
import { SiteLayout } from '../site/SiteLayout';

export function PreviewPage() {
  const { id = '' } = useParams();
  const query = usePage(id);
  return (
    <RenderModeProvider value="preview">
      <div style={{ padding: '8px 16px', background: '#ad4e00', color: '#fff', textAlign: 'center' }}>
        Bản nháp{query.data && `: ${query.data.title}`}. Khách chưa thấy nội dung này cho tới khi bạn xuất bản.
      </div>
      <SiteLayout>
        <DataState query={query} isEmpty={() => false} emptyText="">
          {(page) => <Render config={puckConfig} data={page.draft} />}
        </DataState>
      </SiteLayout>
    </RenderModeProvider>
  );
}
