import { apiService } from './api.service';
import type { Abonnes } from '@/types/backend.types';

class AbonneService {
  async getAbonnes(): Promise<Abonnes[]> {
    return apiService.get<Abonnes[]>('/abonnes');
  }

  async getAbonneById(id: number): Promise<Abonnes> {
    return apiService.get<Abonnes>(`/abonnes/${id}`);
  }

  async getAbonnesBySecteur(secteurId: number): Promise<Abonnes[]> {
    return apiService.get<Abonnes[]>(`/abonnes?secteurId=${secteurId}`);
  }

  async getAbonnesByCentres(): Promise<Abonnes[]> {
    return apiService.get<Abonnes[]>('/abonnes/centres');
  }
}

export const abonneService = new AbonneService();
