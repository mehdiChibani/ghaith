import { apiService } from './api.service';
import type { Reactif } from '@/types/backend.types';

export type CreateReactifPayload = Omit<Reactif, 'id'>;
export type UpdateReactifPayload = Partial<Reactif>;

export const reactifService = {
  getAllReactifs: async (): Promise<Reactif[]> => {
    return apiService.get<Reactif[]>('/reactifs');
  },

  getReactifById: async (id: number): Promise<Reactif> => {
    return apiService.get<Reactif>(`/reactifs/${id}`);
  },

  createReactif: async (payload: CreateReactifPayload): Promise<Reactif> => {
    return apiService.post<Reactif>('/reactifs', payload);
  },

  updateReactif: async (id: number, payload: UpdateReactifPayload): Promise<Reactif> => {
    return apiService.put<Reactif>(`/reactifs/${id}`, payload);
  },

  deleteReactif: async (id: number): Promise<void> => {
    return apiService.delete<void>(`/reactifs/${id}`);
  },
};
