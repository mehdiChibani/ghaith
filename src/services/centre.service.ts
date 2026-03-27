import { apiService } from "./api.service";
import type { Centre } from "@/types/backend.types";

class CentreService {
  async getCentres(): Promise<Centre[]> {
    return apiService.get<Centre[]>('/centres');
  }

  async getCentresOfProvince(): Promise<Centre[]> {
    return apiService.get<Centre[]>('/centres/by-province');
  }

  async getCentreById(id: number): Promise<Centre> {
    return apiService.get<Centre>(`/centres/id/${id}`);
  }

  async getCentreStats(): Promise<any> {
    return apiService.get('/centres/stats');
  }

  async getCentresStatsList(agenceId?: number): Promise<any[]> {
    return apiService.get<any[]>('/centres/stats/list', { params: { agenceId } });
  }

  async getCentreStatsById(id: number): Promise<any> {
    return apiService.get(`/centres/stats/${id}`);
  }
  
  async createCentre(payload: Omit<Centre, 'id'>): Promise<Centre> {
    return apiService.post<Centre>('/centres', payload);
  }

  async updateCentre(id: number, payload: Partial<Centre>): Promise<Centre> {
    return apiService.put<Centre>(`/centres/${id}`, payload);
  }

  async deleteCentre(id: number): Promise<void> {
    return apiService.delete(`/centres/${id}`);
  }

  async getDashboardStats() {
    return apiService.get('/centres/dashboard-stats');
  }
}

export const centreService = new CentreService();
