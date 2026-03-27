import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import type { Utilisateur } from "@/types/database.types";

const getApiBaseUrl = async () => {
  const stored = await AsyncStorage.getItem("api_base_url");
  return stored || "http://localhost:3006/api/v1";
};

export type UserProfile = "CENTRE" | "AGENCE" | "DP" | "DR_EXPLOITATION" | "DR_ADMINISTRATION";

export interface LoginCredentials {
  matricule: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  user: Omit<Utilisateur, 'password'>;
}

interface AuthContextType {
  user: Omit<Utilisateur, 'password'> | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<AuthResponse>;
  logout: () => void;
  getProfile: () => Promise<Omit<Utilisateur, 'password'>>;
  changePassword: (oldPassword: string, newPassword: string) => Promise<void>;
  resetPassword: (matricule: string) => Promise<void>;
  hasPermission: (requiredProfile: string | string[]) => boolean;
  canAccessEntity: (entityId?: number, allowedProfile?: UserProfile) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Omit<Utilisateur, 'password'> | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(async () => {
    await AsyncStorage.multiRemove(["auth_token", "refresh_token", "user"]);
    setToken(null);
    setUser(null);
  }, []);

  const refreshTokenInternal = useCallback(async (): Promise<string> => {
    const rfToken = await AsyncStorage.getItem("refresh_token");
    if (!rfToken) {
      await logout();
      throw new Error("Pas de refresh token");
    }

    try {
      const baseUrl = await getApiBaseUrl();
      const response = await fetch(`${baseUrl}/auth/refresh-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken: rfToken }),
      });

      if (!response.ok) throw new Error("Échec du rafraîchissement");

      const data = await response.json();
      await AsyncStorage.setItem("auth_token", data.token);
      setToken(data.token);
      return data.token;
    } catch (error) {
      await logout();
      throw error;
    }
  }, [logout]);

  async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const baseUrl = await getApiBaseUrl();

    const makeRequest = async (authToken?: string) => {
      const headers: HeadersInit = {
        "Content-Type": "application/json",
        ...(authToken && { Authorization: `Bearer ${authToken}` }),
        ...options.headers,
      };

      return fetch(`${baseUrl}${endpoint}`, {
        ...options,
        headers,
      });
    };

    let currentToken = await AsyncStorage.getItem("auth_token");
    let response = await makeRequest(currentToken || undefined);

    if (response.status === 401 && !endpoint.includes("/auth/refresh")) {
      try {
        const newToken = await refreshTokenInternal();
        response = await makeRequest(newToken);
      } catch {
        await AsyncStorage.multiRemove(["auth_token", "refresh_token", "user"]);
        throw new Error("Session expirée, veuillez vous reconnecter.");
      }
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error ${response.status}`);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json();
  }

  useEffect(() => {
    const init = async () => {
      try {
        const [storedToken, storedUser] = await AsyncStorage.multiGet(["auth_token", "user"]);
        if (storedToken[1] && storedUser[1]) {
          setToken(storedToken[1]);
          setUser(JSON.parse(storedUser[1]));
        }
      } catch {
        await logout();
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, [logout]);

  const login = useCallback(async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const baseUrl = await getApiBaseUrl();
    const response = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || "Identifiants invalides");
    }

    const data: AuthResponse = await response.json();

    await AsyncStorage.multiSet([
      ["auth_token", data.token],
      ["refresh_token", data.refreshToken],
      ["user", JSON.stringify(data.user)],
    ]);

    setToken(data.token);
    setUser(data.user);

    return data;
  }, []);

  const getProfile = useCallback(async (): Promise<Omit<Utilisateur, 'password'>> => {
    const fetchedUser = await apiRequest<Omit<Utilisateur, 'password'>>("/auth/profile");
    await AsyncStorage.setItem("user", JSON.stringify(fetchedUser));
    setUser(fetchedUser);
    return fetchedUser;
  }, []);

  const changePassword = useCallback(async (oldPassword: string, newPassword: string): Promise<void> => {
    await apiRequest("/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ oldPassword, newPassword }),
    });
  }, []);

  const resetPassword = useCallback(async (matricule: string): Promise<void> => {
    await apiRequest("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ matricule }),
    });
  }, []);

  const hasPermission = useCallback((requiredProfile: string | string[]): boolean => {
    if (!user) return false;
    return Array.isArray(requiredProfile)
      ? requiredProfile.includes(user.profil)
      : user.profil === requiredProfile;
  }, [user]);

  const canAccessEntity = useCallback((entityId?: number, allowedProfile?: UserProfile): boolean => {
    if (!user) return false;
    if (allowedProfile && user.profil !== allowedProfile) return false;
    return !entityId || user.entiteId === entityId;
  }, [user]);

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated: !!user && !!token,
    isLoading,
    login,
    logout,
    getProfile,
    changePassword,
    resetPassword,
    hasPermission,
    canAccessEntity,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
