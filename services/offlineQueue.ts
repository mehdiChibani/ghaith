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
  serverData?: any; // populated on conflict
}

const STORAGE_KEY = 'gde_offline_queue';

export const offlineQueue = {
  getAll(): OfflineQueueItem[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  save(items: OfflineQueueItem[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  },

  add(type: OfflineItemType, payload: any): OfflineQueueItem {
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
    this.save(items);
    return item;
  },

  remove(id: string) {
    const items = this.getAll().filter(i => i.id !== id);
    this.save(items);
  },

  updateStatus(id: string, status: OfflineQueueItem['status'], serverData?: any) {
    const items = this.getAll().map(i => 
      i.id === id ? { ...i, status, ...(serverData ? { serverData } : {}), retryCount: i.retryCount + (status === 'failed' ? 1 : 0) } : i
    );
    this.save(items);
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

  clear() {
    localStorage.removeItem(STORAGE_KEY);
  },
};

export const typeLabels: Record<OfflineItemType, string> = {
  'releve-hydraulique': 'Relevé Hydraulique',
  'releve-energie': 'Relevé Énergie',
  'releve-gep': 'Relevé GEP',
  'perte-technique': 'Perte Technique',
  'transaction-interne': 'Transaction Interne',
};
