import { apiService } from './api.service';
import type { TransactionInterne } from '@/types/backend.types';

export const transactionInterneService = {
  getTransactionsInternes: async (): Promise<TransactionInterne[]> => {
    return apiService.get<TransactionInterne[]>('/transactions-internes');
  },

  getTransactionsInternesByPeriode: async (): Promise<TransactionInterne[]> => {
    return apiService.get<TransactionInterne[]>('/transactions-internes/periode');
  },

  getTransactionsInternesByCentre: async (): Promise<TransactionInterne[]> => {
    return apiService.get<TransactionInterne[]>('/transactions-internes/centre-periode');
  },

  getTransactionInterneById: async (id: number): Promise<TransactionInterne> => {
    return apiService.get<TransactionInterne>(`/transactions-internes/${id}`);
  },

  validateTransactionInterne: async (id: number, commentaire?: string): Promise<TransactionInterne> => {
    return apiService.patch<TransactionInterne>(`/transactions-internes/${id}/validate`, commentaire);
  },

  rejectTransactionInterne: async (id: number, commentaire: string): Promise<TransactionInterne> => {
    return apiService.patch<TransactionInterne>(`/transactions-internes/${id}/reject`, commentaire);
  },

  createTransactionInterne: async (payload: Omit<TransactionInterne, 'id'>): Promise<TransactionInterne> => {
    return apiService.post<TransactionInterne>('/transactions-internes', payload);
  },

  updateTransactionInterne: async (id: number, payload: Partial<TransactionInterne>): Promise<TransactionInterne> => {
    return apiService.put<TransactionInterne>(`/transactions-internes/${id}`, payload);
  },

  deleteTransactionInterne: async (id: number): Promise<void> => {
    return apiService.delete<void>(`/transactions-internes/${id}`);
  },
};
