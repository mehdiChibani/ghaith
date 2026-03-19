import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import type { Utilisateur } from "@/types/database.types";
import { useNavigate } from "react-router-dom";

const getApiBaseUrl = () =>
  localStorage.getItem("api_base_url") ||
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:3006/api/v1";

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
  const navigate = useNavigate();

  // --- 1. LOGOUT (Défini en premier pour être accessible partout) ---
  const logout = useCallback(() => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
    navigate("/login");
  }, [navigate]);

  // --- 2. REFRESH TOKEN (Met à jour le state pour React) ---
  const refreshTokenInternal = useCallback(async (): Promise<string> => {
    const rfToken = localStorage.getItem("refresh_token");
    if (!rfToken) {
      logout();
      throw new Error("Pas de refresh token");
    }

    try {
      const response = await fetch(`${getApiBaseUrl()}/auth/refresh-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken: rfToken }),
      });

      if (!response.ok) throw new Error("Échec du rafraîchissement");

      const data = await response.json();

      // Mise à jour persistante et réactive
      localStorage.setItem("auth_token", data.token);
      setToken(data.token);
      return data.token;
    } catch (error) {
      logout(); // C'est ici que l'application "se ferme" (setUser(null))
      throw error;
    }
  }, [logout]);


  // --- 4. INITIALISATION (Au chargement de la page) ---
  useEffect(() => {
    const storedToken = localStorage.getItem("auth_token");
    const storedUser = localStorage.getItem("user");

    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } catch {
        logout();
      }
    }
    setIsLoading(false);
  }, [logout]);

  // --- 5. FONCTIONS ACTIONS ---
  const login = useCallback(async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await apiRequest<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });

    localStorage.setItem("auth_token", response.token);
    localStorage.setItem("refresh_token", response.refreshToken);
    localStorage.setItem("user", JSON.stringify(response.user));

    setToken(response.token);
    setUser(response.user);

    return response;
  }, [apiRequest]);

  const getProfile = useCallback(async (): Promise<Omit<Utilisateur, 'password'>> => {
    const fetchedUser = await apiRequest<Omit<Utilisateur, 'password'>>("/auth/profile");
    localStorage.setItem("user", JSON.stringify(fetchedUser));
    setUser(fetchedUser);
    return fetchedUser;
  }, [apiRequest]);

  const changePassword = useCallback(async (oldPassword: string, newPassword: string): Promise<void> => {
    await apiRequest("/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ oldPassword, newPassword }),
    });
  }, [apiRequest]);

  const resetPassword = useCallback(async (matricule: string): Promise<void> => {
    await apiRequest("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ matricule }),
    });
  }, [apiRequest]);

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

  async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const makeRequest = async (token?: string) => {
      const headers: HeadersInit = {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      };

      return fetch(`${getApiBaseUrl()}${endpoint}`, {
        ...options,
        headers,
      });
    };

    let token = localStorage.getItem("auth_token");
    let response = await makeRequest(token || undefined);

    // 🔁 Si token expiré, on tente un refresh
    if (response.status === 401 && !endpoint.includes("/auth/refresh")) {
      try {
        const newToken = await refreshTokenInternal();
        response = await makeRequest(newToken);
      } catch {
        localStorage.removeItem("auth_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("user");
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

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
