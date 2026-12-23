import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { dictionary } from './dictionary';

it('dịch đủ mọi chữ có sẵn của Puck và giữ nguyên chỗ chèn giá trị', () => {
  const source = readFileSync('node_modules/@puckeditor/core/dist/index.js', 'utf8');
  const start = source.indexOf('defaultDictionary = {');
  const block = source.slice(start, source.indexOf('};', start));
  const entries = [...block.matchAll(/"([a-z0-9-]+)": "([^"]+)"/g)];
  expect(entries.length).toBeGreaterThan(50);
  for (const [, key, english] of entries) {
    const text = dictionary[key];
    expect(text, key).toBeTruthy();
    expect(text!.match(/\{\w+\}/g) ?? [], key).toEqual(english.match(/\{\w+\}/g) ?? []);
  }
});
