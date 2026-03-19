import { apiService } from './api.service';
import type { CptHydraulique } from '@/types/backend.types';

export type CreateCptHydrauliquePayload = Omit<CptHydraulique, 'id'>;
export type UpdateCptHydrauliquePayload = Partial<CptHydraulique>;

export const compteurHydrauliqueService = {
  getAllCompteursHydrauliques: async (): Promise<CptHydraulique[]> => {
    return apiService.get<CptHydraulique[]>('/compteurs-hydrauliques');
  },

  getCompteurHydrauliqueById: async (id: number): Promise<CptHydraulique> => {
    return apiService.get<CptHydraulique>(`/compteurs-hydrauliques/${id}`);
  },

  createCompteurHydraulique: async (payload: CreateCptHydrauliquePayload): Promise<CptHydraulique> => {
    return apiService.post<CptHydraulique>('/compteurs-hydrauliques', payload);
  },

  updateCompteurHydraulique: async (id: number, payload: UpdateCptHydrauliquePayload): Promise<CptHydraulique> => {
    return apiService.put<CptHydraulique>(`/compteurs-hydrauliques/${id}`, payload);
  },

  patchCompteurHydrauliqueLocation: async (id: number, geom: { type: string; coordinates: number[] }): Promise<CptHydraulique> => {
    return apiService.patch<CptHydraulique>(`/compteurs-hydrauliques/${id}/location`, geom);
  },

  deleteCompteurHydraulique: async (id: number): Promise<void> => {
    return apiService.delete<void>(`/compteurs-hydrauliques/${id}`);
  },
};
