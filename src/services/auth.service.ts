import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Utilisateur } from "@/types/database.types";

const getApiBaseUrl = async () => {
  const stored = await AsyncStorage.getItem("api_base_url");
  return stored || "http://localhost:3006/api/v1";
};

export interface LoginCredentials {
  matricule: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: Omit<Utilisateur, 'password'>;
}

export type UserProfile = "CENTRE" | "AGENCE" | "DP" | "DR_EXPLOITATION" | "DR_ADMINISTRATION";

let cachedUser: Omit<Utilisateur, 'password'> | null = null;
let cachedToken: string | null = null;

async function loadCache() {
  try {
    const [tokenEntry, userEntry] = await AsyncStorage.multiGet(["auth_token", "user"]);
    cachedToken = tokenEntry[1];
    cachedUser = userEntry[1] ? JSON.parse(userEntry[1]) : null;
  } catch {
    cachedToken = null;
    cachedUser = null;
  }
}
loadCache();

class AuthService {
  private async apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = cachedToken || (await AsyncStorage.getItem("auth_token"));
    const baseUrl = await getApiBaseUrl();
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    };

    const response = await fetch(`${baseUrl}${endpoint}`, {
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
    await AsyncStorage.multiSet([
      ["auth_token", response.token],
      ["user", JSON.stringify(response.user)],
    ]);
    cachedToken = response.token;
    cachedUser = response.user;
    return response;
  }

  async logout(): Promise<void> {
    await AsyncStorage.multiRemove(["auth_token", "user", "refresh_token"]);
    cachedToken = null;
    cachedUser = null;
  }

  getCurrentUser(): Omit<Utilisateur, 'password'> | null {
    return cachedUser;
  }

  isAuthenticated(): boolean {
    return !!cachedToken;
  }

  async getProfile(): Promise<Omit<Utilisateur, 'password'>> {
    const user = await this.apiRequest<Omit<Utilisateur, 'password'>>("/auth/profile");
    await AsyncStorage.setItem("user", JSON.stringify(user));
    cachedUser = user;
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
    if (!cachedUser) return false;
    return Array.isArray(requiredProfile)
      ? requiredProfile.includes(cachedUser.profil)
      : cachedUser.profil === requiredProfile;
  }

  canAccessEntity(entityId?: number, allowedProfile?: UserProfile): boolean {
    if (!cachedUser) return false;
    if (allowedProfile && cachedUser.profil !== allowedProfile) return false;
    return !entityId || cachedUser.entiteId === entityId;
  }

  getDashboardRoute(): string {
    if (!cachedUser) return "/(auth)/login";
    switch (cachedUser.profil) {
      case "CENTRE":
        return "/(main)/dashboard";
      case "AGENCE":
        return "/(main)/dashboard";
      case "DP":
        return "/(main)/dashboard";
      case "DR_EXPLOITATION":
        return "/(main)/dashboard";
      case "DR_ADMINISTRATION":
        return "/(main)/dashboard";
      default:
        return "/(auth)/login";
    }
  }
}

export const authService = new AuthService();
