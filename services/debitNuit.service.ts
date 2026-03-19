import { apiService } from './api.service';
import type { DebitNuit } from '@/types/backend.types';

export type CreateDebitNuitPayload = Omit<DebitNuit, 'id'>;

export const debitNuitService = {
  getDebitsNuit: async (periode?: string): Promise<DebitNuit[]> => {
    const params = periode ? `?periode=${periode}` : '';
    return apiService.get<DebitNuit[]>(`/debits-nuit${params}`);
  },

  getDebitNuitById: async (id: number): Promise<DebitNuit> => {
    return apiService.get<DebitNuit>(`/debits-nuit/${id}`);
  },

  createDebitNuit: async (payload: CreateDebitNuitPayload): Promise<DebitNuit> => {
    return apiService.post<DebitNuit>('/debits-nuit', payload);
  },

  updateDebitNuit: async (id: number, payload: Partial<DebitNuit>): Promise<DebitNuit> => {
    return apiService.put<DebitNuit>(`/debits-nuit/${id}`, payload);
  },

  deleteDebitNuit: async (id: number): Promise<void> => {
    return apiService.delete<void>(`/debits-nuit/${id}`);
  },
};
