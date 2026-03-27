import { apiService } from './api.service';
import type { ReleveHydraulique } from '@/types/backend.types';

export const releveHydrauliqueService = {
  getRelevesHydrauliques: async (): Promise<ReleveHydraulique[]> => {
    return apiService.get<ReleveHydraulique[]>('/releves-hydrauliques');
  },

  getRelevesHydrauliquesByPeriode: async (): Promise<ReleveHydraulique[]> => {
    return apiService.get<ReleveHydraulique[]>('/releves-hydrauliques/periode');
  },

  getReleveHydrauliqueById: async (id: number): Promise<ReleveHydraulique> => {
    return apiService.get<ReleveHydraulique>(`/releves-hydrauliques/${id}`);
  },

  createReleveHydraulique: async (payload: Omit<ReleveHydraulique, 'id'>): Promise<ReleveHydraulique> => {
    return apiService.post<ReleveHydraulique>('/releves-hydrauliques', payload);
  },

  updateReleveHydraulique: async (id: number, payload: Partial<ReleveHydraulique>): Promise<ReleveHydraulique> => {
    return apiService.put<ReleveHydraulique>(`/releves-hydrauliques/${id}`, payload);
  },

  deleteReleveHydraulique: async (id: number): Promise<void> => {
    return apiService.delete<void>(`/releves-hydrauliques/${id}`);
  },

  submitReleveHydraulique: async (id: number): Promise<ReleveHydraulique> => {
    return apiService.patch<ReleveHydraulique>(`/releves-hydrauliques/${id}/submit`, {});
  },

  validateReleveHydraulique: async (id: number, commentaire?: string): Promise<ReleveHydraulique> => {
    return apiService.patch<ReleveHydraulique>(`/releves-hydrauliques/${id}/validate`, commentaire);
  },

  rejectReleveHydraulique: async (id: number, commentaire: string): Promise<ReleveHydraulique> => {
    return apiService.patch<ReleveHydraulique>(`/releves-hydrauliques/${id}/reject`, commentaire);
  },
};
