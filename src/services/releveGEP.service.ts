import { apiService } from './api.service';
import type { ReleveGEP } from '@/types/backend.types';

export const releveGEPService = {
  getRelevesGEP: async (): Promise<ReleveGEP[]> => {
    return apiService.get<ReleveGEP[]>('/releves-gep');
  },

  getRelevesGEPByPeriode: async (): Promise<ReleveGEP[]> => {
    return apiService.get<ReleveGEP[]>('/releves-gep/periode');
  },

  getReleveGEPById: async (id: number): Promise<ReleveGEP> => {
    return apiService.get<ReleveGEP>(`/releves-gep/${id}`);
  },

  createReleveGEP: async (payload: Omit<ReleveGEP, 'id'>): Promise<ReleveGEP> => {
    return apiService.post<ReleveGEP>('/releves-gep', payload);
  },

  updateReleveGEP: async (id: number, payload: Partial<ReleveGEP>): Promise<ReleveGEP> => {
    return apiService.put<ReleveGEP>(`/releves-gep/${id}`, payload);
  },

  deleteReleveGEP: async (id: number): Promise<void> => {
    return apiService.delete<void>(`/releves-gep/${id}`);
  },

  submitReleveGEP: async (id: number): Promise<ReleveGEP> => {
    return apiService.patch<ReleveGEP>(`/releves-gep/${id}/submit`, {});
  },

  validateReleveGEP: async (id: number, commentaire?: string): Promise<ReleveGEP> => {
    return apiService.patch<ReleveGEP>(`/releves-gep/${id}/validate`, commentaire);
  },

  rejectReleveGEP: async (id: number, commentaire: string): Promise<ReleveGEP> => {
    return apiService.patch<ReleveGEP>(`/releves-gep/${id}/reject`, commentaire);
  },
};
