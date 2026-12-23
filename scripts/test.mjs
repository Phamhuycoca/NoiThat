// Trên Windows, terminal mở ở "c:\..." (chữ thường) làm Vitest bị nạp hai lần và không chạy được test nào.
// Đưa ổ đĩa về chữ hoa rồi mới gọi Vitest.
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..').replace(/^[a-z]:/, (d) => d.toUpperCase());
const result = spawnSync(
  process.execPath,
  [path.join(root, 'node_modules/vitest/vitest.mjs'), 'run', ...process.argv.slice(2)],
  { cwd: root, stdio: 'inherit' },
);
process.exit(result.status ?? 1);
