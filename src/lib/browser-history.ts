import type { HistoryItem } from '@/types';

const legacyKey = 'app_history';

function legacyHistory(): HistoryItem[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(legacyKey) ?? '[]');
    return Array.isArray(stored) ? stored.filter((item) =>
      item && typeof item.id === 'string' && typeof item.title === 'string' &&
      Number.isFinite(item.timestamp) && item.output !== undefined) : [];
  } catch {
    return [];
  }
}

export async function browserHistory(scope: string, update?: (items: HistoryItem[]) => HistoryItem[]): Promise<HistoryItem[]> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('aqil-history', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('history');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    return await new Promise<HistoryItem[]>((resolve, reject) => {
      const transaction = db.transaction('history', update ? 'readwrite' : 'readonly');
      const store = transaction.objectStore('history');
      const request = store.get(scope);
      let result: HistoryItem[] = [];
      request.onsuccess = () => {
        const current = request.result ?? (scope === 'guest' ? legacyHistory() : []);
        result = update ? update(current) : current;
        if (update) store.put(result, scope);
      };
      transaction.oncomplete = () => {
        if (update && scope === 'guest') {
          try { localStorage.removeItem(legacyKey); } catch {}
        }
        resolve(result);
      };
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
}
