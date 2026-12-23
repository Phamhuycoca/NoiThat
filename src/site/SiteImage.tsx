import { useState } from 'react';
import ui from './ui.module.css';

/** Ảnh có khung thay thế khi địa chỉ trống hoặc hỏng, để bố cục không vỡ. */
export function SiteImage({ src, alt, className = '' }: { src?: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState<string>();
  if (!src || failed === src) {
    return (
      <div role="img" aria-label={alt || 'Chưa có ảnh'} className={`${ui.placeholder} ${className}`}>
        {alt || 'Chưa có ảnh'}
      </div>
    );
  }
  return <img src={src} alt={alt} className={className} loading="lazy" onError={() => setFailed(src)} />;
}
