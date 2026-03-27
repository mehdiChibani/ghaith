import { apiService } from './api.service';
import type { Commune } from '@/types/backend.types';

export const communeService = {
  async getAll(): Promise<Commune[]> {
    return apiService.get<Commune[]>('/communes');
  },

  async getById(id: number): Promise<Commune> {
    return apiService.get<Commune>(`/communes/${id}`);
  },

  async getByAgence(agenceId: number): Promise<Commune[]> {
    return apiService.get<Commune[]>(`/agences/${agenceId}/communes`);
  },

  async create(data: Omit<Commune, 'id'>): Promise<Commune> {
    return apiService.post<Commune>('/communes', data);
  },

  async update(id: number, data: Partial<Commune>): Promise<Commune> {
    return apiService.put<Commune>(`/communes/${id}`, data);
  },

  async delete(id: number): Promise<void> {
    return apiService.delete(`/communes/${id}`);
  },
};
