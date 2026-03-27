import { apiService } from './api.service';
import type { AdductionSortie } from '@/types/backend.types';

export type CreateAdductionSortiePayload = Omit<AdductionSortie, 'id'>;
export type UpdateAdductionSortiePayload = Partial<AdductionSortie>;

export const adductionSortieService = {
  getAllAdductionSorties: async (): Promise<AdductionSortie[]> => {
    return apiService.get<AdductionSortie[]>('/adduction-sortie');
  },

  getAdductionSortieById: async (id: number): Promise<AdductionSortie> => {
    return apiService.get<AdductionSortie>(`/adduction-sortie/${id}`);
  },

  createAdductionSortie: async (payload: CreateAdductionSortiePayload): Promise<AdductionSortie> => {
    return apiService.post<AdductionSortie>('/adduction-sortie', payload);
  },

  updateAdductionSortie: async (id: number, payload: UpdateAdductionSortiePayload): Promise<AdductionSortie> => {
    return apiService.put<AdductionSortie>(`/adduction-sortie/${id}`, payload);
  },

  deleteAdductionSortie: async (id: number): Promise<void> => {
    return apiService.delete<void>(`/adduction-sortie/${id}`);
  },
};
