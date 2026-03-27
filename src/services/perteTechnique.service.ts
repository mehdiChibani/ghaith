import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiService } from './api.service';
import type { Pertes } from '@/types/backend.types';

const getApiBaseUrl = async () => {
  const stored = await AsyncStorage.getItem("api_base_url");
  return stored || "http://localhost:3006/api/v1";
};

export type CreatePertesPayload = Omit<Pertes, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdatePertesPayload = Partial<Pertes>;

export const perteTechniqueService = {
  getAllPertes: async (): Promise<Pertes[]> => {
    return apiService.get<Pertes[]>('/pertes');
  },

  getAllPertesByPeriode: async (): Promise<Pertes[]> => {
    return apiService.get<Pertes[]>('/pertes/periode');
  },

  getPerteById: async (id: number): Promise<Pertes> => {
    return apiService.get<Pertes>(`/pertes/${id}`);
  },

  validatePerte: async (id: number, commentaire?: string): Promise<Pertes> => {
    return apiService.patch<Pertes>(`/pertes/${id}/validate`, commentaire);
  },

  rejectPerte: async (id: number, commentaire: string): Promise<Pertes> => {
    return apiService.patch<Pertes>(`/pertes/${id}/reject`, commentaire);
  },

  createPerte: async (payload: CreatePertesPayload): Promise<Pertes> => {
    return apiService.post<Pertes>('/pertes', payload);
  },

  updatePerte: async (id: number, payload: UpdatePertesPayload): Promise<Pertes> => {
    return apiService.put<Pertes>(`/pertes/${id}`, payload);
  },

  uploadJustificatif: async (id: number, file: FormData): Promise<{ url: string }> => {
    const token = await AsyncStorage.getItem("auth_token");
    const baseUrl = await getApiBaseUrl();

    const response = await fetch(`${baseUrl}/pertes/${id}/justificatif`, {
      method: 'POST',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: file,
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erreur upload' }));
      throw new Error(error.message || "Erreur lors de l'upload du justificatif");
    }
    return response.json();
  },

  downloadJustificatif: async (id: number): Promise<Blob | undefined> => {
    try {
      const token = await AsyncStorage.getItem("auth_token");
      const baseUrl = await getApiBaseUrl();

      const response = await fetch(`${baseUrl}/pertes/${id}/justificatif`, {
        headers: {
          Authorization: `Bearer ${token || ''}`,
        },
      });

      if (!response.ok) {
        throw new Error("Erreur téléchargement");
      }

      return await response.blob();
    } catch (error) {
      console.error(error);
    }
  },

  deletePerte: async (id: number): Promise<void> => {
    return apiService.delete<void>(`/pertes/${id}`);
  },
};
