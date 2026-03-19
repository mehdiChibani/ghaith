import type { Utilisateur } from "@/types/database.types";

// Configuration: Set to true to use real backend API, false for mock data
const getApiBaseUrl = () =>
  localStorage.getItem("api_base_url") ||
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:3006/api/v1";

export interface LoginCredentials {
  matricule: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: Omit<Utilisateur, 'password'>;
}

export type UserProfile = "CENTRE" | "AGENCE" | "DP" | "DR_EXPLOITATION" | "DR_ADMINISTRATION";

class AuthService {
  private async apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = localStorage.getItem("auth_token");
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    };

    const response = await fetch(`${getApiBaseUrl()}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error ${response.status}`);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json();
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await this.apiRequest<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    localStorage.setItem("auth_token", response.token);
    localStorage.setItem("user", JSON.stringify(response.user));
    return response;
  }

  logout(): void {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("user");
  }

  getCurrentUser(): Omit<Utilisateur, 'password'> | null {
    const userStr = localStorage.getItem("user");
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem("auth_token");
  }

  async getProfile(): Promise<Omit<Utilisateur, 'password'>> {
    const user = await this.apiRequest<Omit<Utilisateur, 'password'>>("/auth/profile");
    localStorage.setItem("user", JSON.stringify(user));
    return user;
  }

  async changePassword(oldPassword: string, newPassword: string): Promise<void> {
    await this.apiRequest("/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ oldPassword, newPassword }),
    });
  }

  async resetPassword(matricule: string): Promise<void> {
    await this.apiRequest("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ matricule }),
    });
  }

  hasPermission(requiredProfile: string | string[]): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;

    if (Array.isArray(requiredProfile)) {
      return requiredProfile.includes(user.profil);
    }

    return user.profil === requiredProfile;
  }

  canAccessEntity(entityId?: number, allowedProfile?: UserProfile): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;

    if (allowedProfile && user.profil !== allowedProfile) return false;

    return !entityId || user.entiteId === entityId;
  }

  getDashboardRoute(): string {
    const user = this.getCurrentUser();
    if (!user) return "/login";

    switch (user.profil) {
      case "CENTRE":
        return "/centre/dashboard";
      case "AGENCE":
        return "/agence/dashboard";
      case "DP":
        return "/dp/dashboard";
      case "DR_EXPLOITATION":
        return "/dr/dashboard";
      case "DR_ADMINISTRATION":
        return "/admin/utilisateurs";
      default:
        return "/login";
    }
  }
}

export const authService = new AuthService();
