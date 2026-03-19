import { apiService } from './api.service';
import type { Adduction, AdductionSortie } from '@/types/backend.types';

export type CreateAdductionPayload = Omit<Adduction, 'id'>;
export type UpdateAdductionPayload = Partial<Adduction>;
export type CreateAdductionSortiePayload = Omit<AdductionSortie, 'id'>;
export type UpdateAdductionSortiePayload = Partial<AdductionSortie>;

export const adductionService = {
  getAllAdductions: async (): Promise<Adduction[]> => {
    return apiService.get<Adduction[]>('/adductions');
  },

  getAdductionById: async (id: number): Promise<Adduction> => {
    return apiService.get<Adduction>(`/adductions/${id}`);
  },

  createAdduction: async (payload: CreateAdductionPayload): Promise<Adduction> => {
    return apiService.post<Adduction>('/adductions', payload);
  },

  updateAdduction: async (id: number, payload: UpdateAdductionPayload): Promise<Adduction> => {
    return apiService.put<Adduction>(`/adductions/${id}`, payload);
  },

  patchAdductionLocation: async (id: number, geom: { type: string; coordinates: number[][] }): Promise<Adduction> => {
    return apiService.patch<Adduction>(`/adductions/${id}/location`, geom);
  },

  deleteAdduction: async (id: number): Promise<void> => {
    return apiService.delete<void>(`/adductions/${id}`);
  },

  // Adduction Sortie methods
  getAllAdductionSorties: async (): Promise<AdductionSortie[]> => {
    return apiService.get<AdductionSortie[]>('/adduction-sorties');
  },

  getAdductionSortieById: async (id: number): Promise<AdductionSortie> => {
    return apiService.get<AdductionSortie>(`/adduction-sortie/${id}`);
  },

  getAdductionSortiesByAdductionId: async (adductionId: number): Promise<AdductionSortie[]> => {
    return apiService.get<AdductionSortie[]>(`/adductions/${adductionId}/sorties`);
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
