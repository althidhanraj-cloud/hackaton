const DB_NAME = 'aarogya_offline_vault_db';
const DB_VERSION = 1;
const STORE_MEDIA = 'media_records';

function openVaultDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      return reject(new Error('IndexedDB unsupported'));
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_MEDIA)) {
        const store = db.createObjectStore(STORE_MEDIA, { keyPath: 'id' });
        store.createIndex('by_health_id', 'healthId', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// Save injury or report media asynchronously in IndexedDB (avoids localStorage quota limits)
export async function saveMediaToVault({ id, healthId, kind, title, dataUrl }) {
  if (!dataUrl) return null;
  try {
    const db = await openVaultDb();
    const record = {
      id: id || `media-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      healthId: healthId || 'GENERAL',
      kind: kind || 'scan',
      title: title || 'Health Attachment',
      dataUrl,
      savedAt: new Date().toISOString()
    };
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_MEDIA, 'readwrite');
      tx.objectStore(STORE_MEDIA).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return record.id;
  } catch {
    return null;
  }
}

export async function getMediaByHealthId(healthId) {
  if (!healthId) return [];
  try {
    const db = await openVaultDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_MEDIA, 'readonly');
      const idx = tx.objectStore(STORE_MEDIA).index('by_health_id');
      const req = idx.getAll(healthId);
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}