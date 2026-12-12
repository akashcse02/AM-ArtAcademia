export type PendingCloudSync = { id: string; title: string; data: unknown; createdAt: number };
const DB_NAME = 'am-art-academia-offline';
const STORE = 'pending-sync';
function openQueueDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => { const db = request.result; if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' }); };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Offline queue unavailable.'));
  });
}
export async function queueCloudSync(item: PendingCloudSync) {
  const db = await openQueueDb();
  return new Promise<void>((resolve, reject) => { const tx = db.transaction(STORE, 'readwrite'); tx.objectStore(STORE).put(item); tx.oncomplete = () => { db.close(); resolve(); }; tx.onerror = () => { db.close(); reject(tx.error); }; });
}
export async function readCloudQueue(): Promise<PendingCloudSync[]> {
  const db = await openQueueDb();
  return new Promise((resolve, reject) => { const req = db.transaction(STORE, 'readonly').objectStore(STORE).getAll(); req.onsuccess = () => { db.close(); resolve((req.result ?? []) as PendingCloudSync[]); }; req.onerror = () => { db.close(); reject(req.error); }; });
}
export async function removeQueuedSync(id: string) {
  const db = await openQueueDb();
  return new Promise<void>((resolve, reject) => { const tx = db.transaction(STORE, 'readwrite'); tx.objectStore(STORE).delete(id); tx.oncomplete = () => { db.close(); resolve(); }; tx.onerror = () => { db.close(); reject(tx.error); }; });
}
export async function flushCloudQueue() {
  if (!navigator.onLine) return { sent: 0, pending: (await readCloudQueue()).length };
  const items = await readCloudQueue(); let sent = 0;
  for (const item of items) {
    try {
      const response = await fetch('/api/cloud-sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: item.title, data: item.data }) });
      if (response.ok) { await removeQueuedSync(item.id); sent += 1; }
      else if (response.status === 401) break;
    } catch { break; }
  }
  return { sent, pending: (await readCloudQueue()).length };
}
