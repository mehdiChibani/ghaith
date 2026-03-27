import { apiService } from './api.service';
import type { Installation } from '@/types/backend.types';

export type CreateInstallationPayload = Omit<Installation, 'id'>;
export type UpdateInstallationPayload = Partial<Installation>;

export const installationService = {
  getInstallations: async (): Promise<Installation[]> => {
    return apiService.get<Installation[]>('/installations');
  },

  getInstallationById: async (id: number): Promise<Installation> => {
    return apiService.get<Installation>(`/installations/${id}`);
  },

  createInstallation: async (payload: CreateInstallationPayload): Promise<Installation> => {
    return apiService.post<Installation>('/installations', payload);
  },

  updateInstallation: async (id: number, payload: UpdateInstallationPayload): Promise<Installation> => {
    return apiService.put<Installation>(`/installations/${id}`, payload);
  },

  patchInstallationLocation: async (id: number, geom: { type: string; coordinates: number[] }): Promise<Installation> => {
    return apiService.patch<Installation>(`/installations/${id}/location`, geom);
  },
  
  deleteInstallation: async (id: number): Promise<void> => {
    return apiService.delete<void>(`/installations/${id}`);
  },
};
