import { Alert, Button } from 'antd';

export function LoadError({ error, onRetry }: { error: Error | null; onRetry: () => void }) {
  if (!error) return null;
  return (
    <Alert
      type="error"
      showIcon
      title={error.message}
      action={<Button size="small" onClick={onRetry}>Thử lại</Button>}
      style={{ marginBottom: 16 }}
    />
  );
}
