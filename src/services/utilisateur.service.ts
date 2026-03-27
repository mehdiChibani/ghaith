import { apiService } from './api.service';
import type { Utilisateur } from '@/types/backend.types';

export const utilisateurService = {
  getUtilisateurs: async (): Promise<Utilisateur[]> => {
    return apiService.get<Utilisateur[]>('/utilisateurs');
  },

  getUtilisateurById: async (id: number): Promise<Utilisateur> => {
    return apiService.get<Utilisateur>(`/utilisateurs/${id}`);
  },

  getUtilisateurByMatricule: async (matricule: string): Promise<Utilisateur> => {
    return apiService.get<Utilisateur>(`/utilisateurs/matricule/${matricule}`);
  },

  createUtilisateur: async (payload: Omit<Utilisateur, 'id' | 'createdAt'>): Promise<Utilisateur> => {
    return apiService.post<Utilisateur>('/utilisateurs', payload);
  },

  updateUtilisateur: async (id: number, payload: Partial<Utilisateur>): Promise<Utilisateur> => {
    return apiService.put<Utilisateur>(`/utilisateurs/${id}`, payload);
  },

  deleteUtilisateur: async (id: number): Promise<void> => {
    return apiService.delete<void>(`/utilisateurs/${id}`);
  },

  activateUtilisateur: async (id: number): Promise<Utilisateur> => {
    return apiService.patch<Utilisateur>(`/utilisateurs/${id}/activate`, {});
  },

  deactivateUtilisateur: async (id: number): Promise<Utilisateur> => {
    return apiService.patch<Utilisateur>(`/utilisateurs/${id}/deactivate`, {});
  },

  resetPassword: async (id: number, newPassword: string): Promise<void> => {
    return apiService.patch<void>(`/utilisateurs/${id}/reset-password`, { newPassword });
  },
};
