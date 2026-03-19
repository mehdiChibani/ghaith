import { apiService } from './api.service';
import type { Province, ProvinceStats } from '@/types/backend.types';

export type CreateProvincePayload = Omit<Province, 'id'>;
export type UpdateProvincePayload = Partial<Province>;

export const provinceService = {
  getAllProvinces: async (): Promise<Province[]> => {
    return apiService.get<Province[]>('/provinces');
  },

  getProvinceById: async (id: number): Promise<Province> => {
    return apiService.get<Province>(`/provinces/${id}`);
  },

  getProvinceCount: async (): Promise<number> => {
    return apiService.get<number>('/provinces/count');
  },

  getDashboardStats: async (): Promise<ProvinceStats> => {
    return apiService.get<ProvinceStats>('/provinces/stats');
  },

  async getProvinceStatsById(id: number): Promise<ProvinceStats> {
    return apiService.get(`/provinces/stats/${id}`);
  },

  checkProvinceExists: async (id: number): Promise<boolean> => {
    return apiService.get<boolean>(`/provinces/exists/${id}`);
  },

  getProvinceByCode: async (code: string): Promise<Province> => {
    return apiService.get<Province>(`/provinces/code/${code}`);
  },

  createProvince: async (payload: CreateProvincePayload): Promise<Province> => {
    return apiService.post<Province>('/provinces', payload);
  },

  updateProvince: async (id: number, payload: UpdateProvincePayload): Promise<Province> => {
    return apiService.put<Province>(`/provinces/${id}`, payload);
  },

  deleteProvince: async (id: number): Promise<void> => {
    return apiService.delete<void>(`/provinces/${id}`);
  },
};
