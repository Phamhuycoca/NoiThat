import { Link } from 'react-router';
import ui from './ui.module.css';
import { useTitle } from './useTitle';

export function NotFound() {
  useTitle('Không tìm thấy trang');
  return (
    <div className={ui.container} style={{ paddingBlock: 96, textAlign: 'center' }}>
      <h1>Không tìm thấy trang</h1>
      <p style={{ margin: '16px 0 28px' }}>Trang này đã được gỡ hoặc đường dẫn không đúng.</p>
      <Link to="/" className={ui.button}>
        Về trang chủ
      </Link>
    </div>
  );
}
