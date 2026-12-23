import { useEffect } from 'react';
import { useSite } from '../api/site';

/** Đặt tên thẻ trình duyệt: "Tên trang | Tên công ty". */
export function useTitle(title: string | undefined) {
  const company = useSite().data?.companyName;
  useEffect(() => {
    if (title) document.title = company ? `${title} | ${company}` : title;
  }, [title, company]);
}
