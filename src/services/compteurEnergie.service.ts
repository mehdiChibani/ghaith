import { apiService } from './api.service';
import type { CptEnergie } from '@/types/backend.types';

export type CreateCptEnergiePayload = Omit<CptEnergie, 'id'>;
export type UpdateCptEnergiePayload = Partial<CptEnergie>;

export const compteurEnergieService = {
  getAllCompteursEnergie: async (): Promise<CptEnergie[]> => {
    return apiService.get<CptEnergie[]>('/compteurs-energie');
  },

  getCompteurEnergieById: async (id: number): Promise<CptEnergie> => {
    return apiService.get<CptEnergie>(`/compteurs-energie/${id}`);
  },

  createCompteurEnergie: async (payload: CreateCptEnergiePayload): Promise<CptEnergie> => {
    return apiService.post<CptEnergie>('/compteurs-energie', payload);
  },

  updateCompteurEnergie: async (id: number, payload: UpdateCptEnergiePayload): Promise<CptEnergie> => {
    return apiService.put<CptEnergie>(`/compteurs-energie/${id}`, payload);
  },

  patchCompteurEnergieLocation: async (id: number, geom: { type: string; coordinates: number[] }): Promise<CptEnergie> => {
    return apiService.patch<CptEnergie>(`/compteurs-energie/${id}/location`, geom);
  },

  deleteCompteurEnergie: async (id: number): Promise<void> => {
    return apiService.delete<void>(`/compteurs-energie/${id}`);
  },
};
