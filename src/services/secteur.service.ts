import { apiService } from './api.service';
import type { Secteur } from '@/types/backend.types';

class SecteurService {
  async getAllSecteurs(): Promise<Secteur[]> {
    return apiService.get<Secteur[]>('/secteurs');
  }

  async getSecteurById(id: number): Promise<Secteur> {
    return apiService.get<Secteur>(`/secteurs/${id}`);
  }

  async createSecteur(payload: Omit<Secteur, 'id'>): Promise<Secteur> {
    return apiService.post<Secteur>('/secteurs', payload);
  }

  async updateSecteur(id: number, payload: Partial<Secteur>): Promise<Secteur> {
    return apiService.put<Secteur>(`/secteurs/${id}`, payload);
  }

  async deleteSecteur(id: number): Promise<void> {
    return apiService.delete(`/secteurs/${id}`);
  }
}

export const secteurService = new SecteurService();
