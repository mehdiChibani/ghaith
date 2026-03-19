import { apiService } from "./api.service";
import type { Agence, Centre } from "@/types/backend.types";

export interface ReleveValidation {
  id: string;
  centreId: number;
  centreNom: string;
  periode: string;
  type: "hydraulique" | "energie" | "gep" | "pertes";
  statut: "en_attente" | "valide" | "rejete";
  dateSoumission: string;
  dateValidation?: string;
  commentaire?: string;
}

export interface CentreKPIs {
  centreId: number;
  centreNom: string;
  volumeProduction: number;
  volumeDistribution: number;
  rendement: number;
  energie: number;
  abonnes: number;
}

export interface DashboardStats {
  agenceId: number;
  totalCentres: number;
  totalAbonnes: number;
  volumeTotal: number;
  rendementMoyen: number;
  releveEnAttente: number;
  abonnesParCategorie: Array<{
    categorie: string;
    effectif: number;
    volume: number;
  }>;
}

class AgenceService {
  // Get all agences (scoped by JWT)
  async getAgences(): Promise<Agence[]> {
    return apiService.get<Agence[]>('/agences');
  }

  async getAgencesByProvince(provinceId: number): Promise<Agence[]> {
    return apiService.get<Agence[]>(`/agences/province/${provinceId}`);
  }

  async getAgenceById(id: number): Promise<Agence> {
    return apiService.get<Agence>(`/agences/${id}`);
  }

  async getAgenceOfCentre(id: number): Promise<Agence> {
    return apiService.get<Agence>(`/agences/centre/${id}`);
  }

  // Centres (scoped by JWT)
  async getCentres() {
    return apiService.get<Centre[]>('/centres/by-agence');
  }

  async getCentreById(id: number) {
    return apiService.get<Centre>(`/centres/${id}`);
  }

  // Validations (scoped by JWT)
  async getRelevesEnAttente(page: number = 1, limit: number = 10) {
    return apiService.get<ReleveValidation[]>(`/agences/releves/en-attente?page=${page}&limit=${limit}`);
  }

  async validerReleve(releveId: string, statut: "valide" | "rejete", commentaire?: string) {
    return apiService.post<ReleveValidation>(`/releves/${releveId}/validation`, { statut, commentaire });
  }

  // KPIs (scoped by JWT)
  async getCentreKPIs(page: number = 1, limit: number = 10) {
    return apiService.get<CentreKPIs[]>(`/agences/kpis?page=${page}&limit=${limit}`);
  }

  // Dashboard Stats (scoped by JWT)
  async getDashboardStats() {
    return apiService.get<DashboardStats>('/agences/stats');
  }

  async getAgenceStatsById(id: number): Promise<DashboardStats> {
    return apiService.get<DashboardStats>(`/agences/stats/${id}`);
  }

  // Agence Stats List (scoped by JWT)
  async getAgenceStatsList(provinceId?: number): Promise<DashboardStats[]> {
    return apiService.post<DashboardStats[]>('/agences/stats/list', provinceId);
  }

  // Agences CRUD
  async createAgence(payload: Omit<Agence, 'id'>) {
    return apiService.post<Agence>('/agences', payload);
  }

  async updateAgence(id: number, payload: Partial<Agence>) {
    return apiService.put<Agence>(`/agences/${id}`, payload);
  }

  async deleteAgence(id: number) {
    return apiService.delete<void>(`/agences/${id}`);
  }
}

export const agenceService = new AgenceService();
