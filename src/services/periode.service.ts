import { apiService } from './api.service';
import type { Periode } from '@/types/backend.types';

export type CreatePeriodePayload = Omit<Periode, 'id' | 'createdAt'>;
export type UpdatePeriodePayload = Partial<Periode>;

export const periodeService = {
  getAllPeriodes: async (): Promise<Periode[]> => {
    return apiService.get<Periode[]>('/periodes');
  },

  getPeriodeById: async (id: number): Promise<Periode> => {
    return apiService.get<Periode>(`/periodes/${id}`);
  },

  createPeriode: async (payload: CreatePeriodePayload): Promise<Periode> => {
    return apiService.post<Periode>('/periodes', payload);
  },

  cloturerPeriode: async (): Promise<Periode> => {
    return apiService.put<Periode>('/periodes/cloture');
  },

  updatePeriode: async (id: number, payload: UpdatePeriodePayload): Promise<Periode> => {
    return apiService.put<Periode>(`/periodes/${id}`, payload);
  },

  deletePeriode: async (id: number): Promise<void> => {
    return apiService.delete<void>(`/periodes/${id}`);
  },
};
