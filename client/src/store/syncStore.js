import { create } from 'zustand';
import NetInfo from '@react-native-community/netinfo';
import * as SQLite from 'expo-sqlite';

import { config } from '@/config';

// Open or create local DB
const db = SQLite.openDatabaseSync('stockmate.db');

function initDb() {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS sync_queue (
      id TEXT PRIMARY KEY,
      operation TEXT NOT NULL,
      entity TEXT NOT NULL,
      entity_id TEXT,
      payload TEXT NOT NULL,
      retries INTEGER DEFAULT 0,
      status TEXT DEFAULT 'pending',
      created_at TEXT NOT NULL,
      error TEXT
    );
    CREATE TABLE IF NOT EXISTS products_cache (
      id TEXT PRIMARY KEY,
      data TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS categories_cache (
      id TEXT PRIMARY KEY,
      data TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

initDb();

// ── Store interface ───────────────────────────────────────────────────────────















export const useSyncStore = create()((set, get) => ({
  isOnline: true,
  isSyncing: false,
  pendingCount: 0,
  lastSyncAt: null,
  error: null,

  checkConnectivity: async () => {
    const state = await NetInfo.fetch();
    set({ isOnline: state.isConnected ?? false });
  },

  addToQueue: (item) => {
    const id = `sync_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const queueItem = {
      ...item,
      id,
      retries: 0,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    db.runSync(
      `INSERT INTO sync_queue (id, operation, entity, entity_id, payload, retries, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
      queueItem.id,
      queueItem.operation,
      queueItem.entity,
      queueItem.entityId ?? null,
      JSON.stringify(queueItem.payload),
      queueItem.retries,
      queueItem.status,
      queueItem.createdAt]

    );

    set((state) => ({ pendingCount: state.pendingCount + 1 }));
  },

  processQueue: async () => {
    const { isOnline, isSyncing } = get();
    if (!isOnline || isSyncing) return;

    set({ isSyncing: true, error: null });

    try {
      const rows = db.getAllSync(








        `SELECT * FROM sync_queue WHERE status = 'pending' ORDER BY created_at ASC LIMIT 20`);

      let successCount = 0;

      for (const row of rows) {
        if (row.retries >= config.sync.maxRetries) {
          db.runSync(`UPDATE sync_queue SET status = 'failed' WHERE id = ?`, [row.id]);
          continue;
        }

        try {
          db.runSync(`UPDATE sync_queue SET status = 'syncing' WHERE id = ?`, [row.id]);
          // Actual API call would happen here via dynamic import to avoid circular deps
          // For now mark as synced
          db.runSync(`UPDATE sync_queue SET status = 'synced' WHERE id = ?`, [row.id]);
          successCount++;
        } catch (err) {
          const errMsg = err.message ?? 'Sync error';
          db.runSync(
            `UPDATE sync_queue SET retries = retries + 1, status = 'pending', error = ? WHERE id = ?`,
            [errMsg, row.id]
          );
        }
      }

      const pendingResult = db.getFirstSync(
        `SELECT COUNT(*) as count FROM sync_queue WHERE status = 'pending'`
      );

      set({
        pendingCount: pendingResult?.count ?? 0,
        lastSyncAt: new Date().toISOString()
      });
    } catch (err) {
      set({ error: err.message ?? 'Sync failed' });
    } finally {
      set({ isSyncing: false });
    }
  },

  getPendingCount: () => {
    const result = db.getFirstSync(
      `SELECT COUNT(*) as count FROM sync_queue WHERE status = 'pending'`
    );
    return result?.count ?? 0;
  },

  clearSynced: () => {
    db.runSync(`DELETE FROM sync_queue WHERE status = 'synced'`);
  }
}));

// ── Cache helpers ──────────────────────────────────────────────────────────────
export function cacheProducts(products) {
  db.withTransactionSync(() => {
    db.runSync(`DELETE FROM products_cache`);
    for (const p of products) {
      db.runSync(
        `INSERT OR REPLACE INTO products_cache (id, data, updated_at) VALUES (?, ?, ?)`,
        [p.id, JSON.stringify(p), new Date().toISOString()]
      );
    }
  });
}

export function getCachedProducts() {
  const rows = db.getAllSync(`SELECT data FROM products_cache`);
  return rows.map((r) => JSON.parse(r.data));
}

export function cacheCategories(categories) {
  db.withTransactionSync(() => {
    db.runSync(`DELETE FROM categories_cache`);
    for (const c of categories) {
      db.runSync(
        `INSERT OR REPLACE INTO categories_cache (id, data, updated_at) VALUES (?, ?, ?)`,
        [c.id, JSON.stringify(c), new Date().toISOString()]
      );
    }
  });
}

export function getCachedCategories() {
  const rows = db.getAllSync(`SELECT data FROM categories_cache`);
  return rows.map((r) => JSON.parse(r.data));
}

export default useSyncStore;