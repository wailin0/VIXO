/**
 * Offline SQLite DB for download metadata.
 * Replaces AsyncStorage for better querying and offline-first support.
 */

import * as SQLite from 'expo-sqlite';

const DB_NAME = 'vixo.db';

let db = null;

async function getDb() {
  if (db) return db;
  db = await SQLite.openDatabaseAsync(DB_NAME);
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS downloads (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      path TEXT NOT NULL,
      thumbnail TEXT,
      duration INTEGER DEFAULT 0,
      size INTEGER DEFAULT 0,
      created_at INTEGER DEFAULT (strftime('%s', 'now'))
    );
  `);
  return db;
}

export async function getDownloadList() {
  const database = await getDb();
  const rows = await database.getAllAsync('SELECT * FROM downloads ORDER BY created_at DESC');
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    path: r.path,
    thumbnail: r.thumbnail,
    duration: r.duration,
    size: r.size,
    created_at: r.created_at,
  }));
}

export async function addDownloadItem(item) {
  const database = await getDb();
  await database.runAsync(
    `INSERT OR REPLACE INTO downloads (id, title, path, thumbnail, duration, size)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      item.id,
      item.title || item.id,
      item.path,
      item.thumbnail || null,
      item.duration || 0,
      item.size || 0,
    ]
  );
}

export async function removeDownloadItem(id) {
  const database = await getDb();
  await database.runAsync('DELETE FROM downloads WHERE id = ?', [id]);
}

export async function getDownloadItem(id) {
  const database = await getDb();
  const row = await database.getFirstAsync('SELECT * FROM downloads WHERE id = ?', [id]);
  return row
    ? {
        id: row.id,
        title: row.title,
        path: row.path,
        thumbnail: row.thumbnail,
        duration: row.duration,
        size: row.size,
      }
    : null;
}
