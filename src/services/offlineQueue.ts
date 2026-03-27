import AsyncStorage from "@react-native-async-storage/async-storage";

export type OfflineItemType =
  | 'releve-hydraulique'
  | 'releve-energie'
  | 'releve-gep'
  | 'perte-technique'
  | 'transaction-interne';

export interface OfflineQueueItem {
  id: string;
  type: OfflineItemType;
  payload: any;
  createdAt: string;
  retryCount: number;
  status: 'pending' | 'syncing' | 'conflict' | 'failed';
  serverData?: any;
}

const STORAGE_KEY = 'gde_offline_queue';

let cachedItems: OfflineQueueItem[] = [];

async function loadFromStorage(): Promise<OfflineQueueItem[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    cachedItems = raw ? JSON.parse(raw) : [];
    return cachedItems;
  } catch {
    cachedItems = [];
    return [];
  }
}

async function saveToStorage(items: OfflineQueueItem[]) {
  cachedItems = items;
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

loadFromStorage();

export const offlineQueue = {
  getAll(): OfflineQueueItem[] {
    return cachedItems;
  },

  async add(type: OfflineItemType, payload: any): Promise<OfflineQueueItem> {
    const items = this.getAll();
    const item: OfflineQueueItem = {
      id: `offline_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      type,
      payload,
      createdAt: new Date().toISOString(),
      retryCount: 0,
      status: 'pending',
    };
    items.push(item);
    await saveToStorage(items);
    return item;
  },

  async remove(id: string) {
    const items = this.getAll().filter(i => i.id !== id);
    await saveToStorage(items);
  },

  async updateStatus(id: string, status: OfflineQueueItem['status'], serverData?: any) {
    const items = this.getAll().map(i =>
      i.id === id
        ? { ...i, status, ...(serverData ? { serverData } : {}), retryCount: i.retryCount + (status === 'failed' ? 1 : 0) }
        : i
    );
    await saveToStorage(items);
  },

  getPending(): OfflineQueueItem[] {
    return this.getAll().filter(i => i.status === 'pending' || i.status === 'failed');
  },

  getConflicts(): OfflineQueueItem[] {
    return this.getAll().filter(i => i.status === 'conflict');
  },

  count(): number {
    return this.getAll().length;
  },

  async clear() {
    await AsyncStorage.removeItem(STORAGE_KEY);
    cachedItems = [];
  },
};

export const typeLabels: Record<OfflineItemType, string> = {
  'releve-hydraulique': 'Relevé Hydraulique',
  'releve-energie': 'Relevé Énergie',
  'releve-gep': 'Relevé GEP',
  'perte-technique': 'Perte Technique',
  'transaction-interne': 'Transaction Interne',
};
