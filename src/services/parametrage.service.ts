import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiService } from './api.service';
import type {
  LicenseInfo,
  PasswordResetRequest,
  CreateLicenseDTO,
  CreatePasswordResetRequestDTO
} from '@/types/parametrage.types';

const getApiBaseUrl = async () => {
  const stored = await AsyncStorage.getItem("api_base_url");
  return stored || "http://localhost:3006/api/v1";
};

export const parametrageService = {
  async getCurrentLicense(): Promise<LicenseInfo> {
    return apiService.get<LicenseInfo>('/parametrage/licences/current');
  },

  async getAllLicenses(): Promise<LicenseInfo[]> {
    return apiService.get<LicenseInfo[]>('/parametrage/licences');
  },

  async createLicense(data: CreateLicenseDTO): Promise<LicenseInfo> {
    return apiService.post<LicenseInfo>('/parametrage/licences', data);
  },

  async deleteLicense(id: number): Promise<void> {
    return apiService.delete(`/parametrage/licences/${id}`);
  },

  async createPasswordResetRequest(data: CreatePasswordResetRequestDTO): Promise<PasswordResetRequest> {
    return apiService.post<PasswordResetRequest>('/parametrage/password-reset', data);
  },

  async getPasswordResetRequests(): Promise<PasswordResetRequest[]> {
    return apiService.get<PasswordResetRequest[]>('/parametrage/password-reset');
  },

  async getPendingPasswordResetRequests(): Promise<PasswordResetRequest[]> {
    return apiService.get<PasswordResetRequest[]>('/parametrage/password-reset/pending');
  },

  async approvePasswordReset(requestId: number, newPassword: string): Promise<void> {
    return apiService.post(`/parametrage/password-reset/${requestId}/approve`, { newPassword });
  },

  async rejectPasswordReset(requestId: number): Promise<void> {
    return apiService.post(`/parametrage/password-reset/${requestId}/reject`, {});
  },
};

export const generateAudit = async (payload: string): Promise<Blob> => {
  const token = await AsyncStorage.getItem("auth_token");
  const baseUrl = await getApiBaseUrl();

  const response = await fetch(`${baseUrl}/parametrage/audit`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    if (response.status === 403) {
      throw new Error("Accès non autorisé pour générer l'audit");
    }
    if (response.status === 400) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || "Paramètres invalides");
    }
    if (response.status === 401) {
      throw new Error("Session expirée. Veuillez vous reconnecter.");
    }
    throw new Error("Erreur lors de la génération du fichier audit");
  }

  return response.blob();
};
