import { Render } from '@puckeditor/core';
import { useParams } from 'react-router';
import { usePublicPage } from '../api/pages';
import { puckConfig } from '../blocks/config';
import { DataState } from './DataState';
import { NotFound } from './NotFound';
import { useTitle } from './useTitle';

function PublishedPage({ slug }: { slug: string | null }) {
  const query = usePublicPage(slug);
  useTitle(query.data?.title);
  // Trang vừa bị gỡ thì không giữ lại bản cũ trong bộ đệm.
  if (query.error?.status === 404) return <NotFound />;
  return (
    <DataState query={query} isEmpty={() => false} emptyText="">
      {(page) => <Render key={page.id} config={puckConfig} data={page.content} />}
    </DataState>
  );
}

export const HomePage = () => <PublishedPage slug={null} />;

export function DynamicPage() {
  const { slug = '' } = useParams();
  return <PublishedPage slug={slug} />;
}
