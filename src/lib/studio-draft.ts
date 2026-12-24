const DATABASE = 'product-studio';
const STORE = 'drafts';
const PRESET_INDEX_KEY = 'preset-index';

export interface StudioDraftMeta {
  id: string;
  name: string;
  savedAt: number;
}

interface StoredPreset<T> {
  meta: StudioDraftMeta;
  data: T;
}

export function studioDraftRequest<T>(
  mode: IDBTransactionMode,
  request: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(DATABASE, 1);
    open.onupgradeneeded = () => {
      if (!open.result.objectStoreNames.contains(STORE)) {
        open.result.createObjectStore(STORE);
      }
    };
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const transaction = db.transaction(STORE, mode);
      const operation = request(transaction.objectStore(STORE));
      transaction.oncomplete = () => {
        db.close();
        resolve(operation.result);
      };
      transaction.onabort = () => {
        db.close();
        reject(transaction.error);
      };
    };
  });
}

export async function listStudioDrafts(): Promise<StudioDraftMeta[]> {
  try {
    const list = await studioDraftRequest<StudioDraftMeta[] | undefined>(
      'readonly',
      (store) => store.get(PRESET_INDEX_KEY),
    );
    return Array.isArray(list) ? list.sort((a, b) => b.savedAt - a.savedAt) : [];
  } catch {
    return [];
  }
}

export async function saveNamedStudioDraft<T>(
  name: string,
  data: T,
  existingId?: string,
): Promise<StudioDraftMeta[]> {
  const id = existingId || `tpl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const meta: StudioDraftMeta = {
    id,
    name: name.trim().slice(0, 60) || 'Template',
    savedAt: Date.now(),
  };
  const current = await listStudioDrafts();
  const nextIndex = [meta, ...current.filter((item) => item.id !== id)].slice(0, 20);
  await studioDraftRequest('readwrite', (store) => store.put({ meta, data } satisfies StoredPreset<T>, `preset:${id}`));
  await studioDraftRequest('readwrite', (store) => store.put(nextIndex, PRESET_INDEX_KEY));
  return nextIndex;
}

export async function loadNamedStudioDraft<T>(id: string): Promise<T | undefined> {
  const record = await studioDraftRequest<StoredPreset<T> | undefined>(
    'readonly',
    (store) => store.get(`preset:${id}`),
  );
  return record?.data;
}

export async function deleteNamedStudioDraft(id: string): Promise<StudioDraftMeta[]> {
  const current = await listStudioDrafts();
  const nextIndex = current.filter((item) => item.id !== id);
  await studioDraftRequest('readwrite', (store) => store.delete(`preset:${id}`));
  await studioDraftRequest('readwrite', (store) => store.put(nextIndex, PRESET_INDEX_KEY));
  return nextIndex;
}
