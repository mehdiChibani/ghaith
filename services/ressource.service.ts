import { apiService } from './api.service';
import type { Ressource } from '@/types/backend.types';

class RessourceService {
  async getAllRessources(): Promise<Ressource[]> {
    return apiService.get<Ressource[]>('/ressources');
  }

  async getRessourceById(id: number): Promise<Ressource> {
    return apiService.get<Ressource>(`/ressources/${id}`);
  }

  async createRessource(payload: Omit<Ressource, 'id'>): Promise<Ressource> {
    return apiService.post<Ressource>('/ressources', payload);
  }

  async updateRessource(id: number, payload: Partial<Ressource>): Promise<Ressource> {
    return apiService.put<Ressource>(`/ressources/${id}`, payload);
  }

  async patchRessourceLocation(id: number, geom: { type: string; coordinates: number[] }): Promise<Ressource> {
    return apiService.patch<Ressource>(`/ressources/${id}/location`, geom);
  }

  async deleteRessource(id: number): Promise<void> {
    await apiService.delete(`/ressources/${id}`);
  }
}

export const ressourceService = new RessourceService();
