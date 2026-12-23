import type { Category, MediaItem, Page, Product, Site } from '../types';
import { createSeed } from './seed';

export const DB_KEY = 'noithat.db';
export const DB_VERSION = 1;

export interface Db {
  categories: Category[];
  products: Product[];
  pages: Page[];
  site: Site;
  media: MediaItem[];
}

export class StorageFullError extends Error {}

function write(data: Db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify({ version: DB_VERSION, data }));
  } catch (error) {
    if (error instanceof DOMException && /quota/i.test(error.name)) throw new StorageFullError();
    throw error;
  }
}

function load(): Db | null {
  try {
    const saved = JSON.parse(localStorage.getItem(DB_KEY) ?? 'null');
    return saved?.version === DB_VERSION && saved.data ? saved.data : null;
  } catch {
    return null;
  }
}

/** Luôn đọc lại từ localStorage, để tab này thấy ngay thay đổi của tab khác. */
export function readDb(): Db {
  return load() ?? resetDb();
}

export function updateDb<T>(fn: (db: Db) => T): T {
  const db = readDb();
  const result = fn(db);
  write(db);
  return result;
}

export function resetDb(): Db {
  const seed = createSeed();
  write(seed);
  return seed;
}
