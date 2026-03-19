import { apiService } from './api.service';
import type { GroupeElectropompe } from '@/types/backend.types';

export type CreateGEPPayload = Omit<GroupeElectropompe, 'id'>;
export type UpdateGEPPayload = Partial<GroupeElectropompe>;

export const gepService = {
  getAllGEPs: async (): Promise<GroupeElectropompe[]> => {
    return apiService.get<GroupeElectropompe[]>('/geps');
  },

  getGEPById: async (id: number): Promise<GroupeElectropompe> => {
    return apiService.get<GroupeElectropompe>(`/geps/${id}`);
  },

  createGEP: async (payload: CreateGEPPayload): Promise<GroupeElectropompe> => {
    return apiService.post<GroupeElectropompe>('/geps', payload);
  },

  updateGEP: async (id: number, payload: UpdateGEPPayload): Promise<GroupeElectropompe> => {
    return apiService.put<GroupeElectropompe>(`/geps/${id}`, payload);
  },

  patchGEPLocation: async (id: number, geom: { type: string; coordinates: number[] } | null): Promise<GroupeElectropompe> => {
    return apiService.patch<GroupeElectropompe>(`/geps/${id}/location`, { geom });
  },

  deleteGEP: async (id: number): Promise<void> => {
    return apiService.delete<void>(`/geps/${id}`);
  },
};
