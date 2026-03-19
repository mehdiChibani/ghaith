import { apiService } from './api.service';
import type { ReleveEnergie } from '@/types/backend.types';

export const releveEnergieService = {
  getRelevesEnergie: async (): Promise<ReleveEnergie[]> => {
    return apiService.get<ReleveEnergie[]>('/releves-energie');
  },

  getRelevesEnergieByPeriode: async (): Promise<ReleveEnergie[]> => {
    return apiService.get<ReleveEnergie[]>('/releves-energie/periode');
  },

  getReleveEnergieById: async (id: number): Promise<ReleveEnergie> => {
    return apiService.get<ReleveEnergie>(`/releves-energie/${id}`);
  },

  createReleveEnergie: async (payload: Omit<ReleveEnergie, 'id'>): Promise<ReleveEnergie> => {
    return apiService.post<ReleveEnergie>('/releves-energie', payload);
  },

  updateReleveEnergie: async (id: number, payload: Partial<ReleveEnergie>): Promise<ReleveEnergie> => {
    return apiService.put<ReleveEnergie>(`/releves-energie/${id}`, payload);
  },

  deleteReleveEnergie: async (id: number): Promise<void> => {
    return apiService.delete<void>(`/releves-energie/${id}`);
  },

  submitReleveEnergie: async (id: number): Promise<ReleveEnergie> => {
    return apiService.patch<ReleveEnergie>(`/releves-energie/${id}/submit`, {});
  },

  validateReleveEnergie: async (id: number, commentaire?: string): Promise<ReleveEnergie> => {
    return apiService.patch<ReleveEnergie>(`/releves-energie/${id}/validate`, commentaire);
  },

  rejectReleveEnergie: async (id: number, commentaire: string): Promise<ReleveEnergie> => {
    return apiService.patch<ReleveEnergie>(`/releves-energie/${id}/reject`, commentaire);
  },
};
