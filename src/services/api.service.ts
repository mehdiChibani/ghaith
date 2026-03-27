import AsyncStorage from "@react-native-async-storage/async-storage";

const getApiBaseUrl = async (): Promise<string> => {
  const stored = await AsyncStorage.getItem("api_base_url");
  return stored || "http://localhost:3006/api/v1";
};

class ApiService {
  private async getToken(): Promise<string | null> {
    return AsyncStorage.getItem("auth_token");
  }

  async setToken(token: string) {
    await AsyncStorage.setItem("auth_token", token);
  }

  async clearToken() {
    await AsyncStorage.removeItem("auth_token");
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = await this.getToken();
    const baseUrl = await getApiBaseUrl();

    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    };

    try {
      const response = await fetch(`${baseUrl}${endpoint}`, {
        ...options,
        headers,
      });

      if (!response.ok) {
        if (response.status === 401) {
          await this.clearToken();
          throw new Error("Session expirée. Veuillez vous reconnecter.");
        }
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || "Une erreur est survenue");
      }

      if (response.status === 204) {
        return undefined as T;
      }

      return response.json();
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Erreur de connexion au serveur");
    }
  }

  async get<T>(
    endpoint: string,
    options: { params?: Record<string, any>; headers?: HeadersInit } = {}
  ): Promise<T> {
    let url = endpoint;
    if (options.params) {
      const queryString = new URLSearchParams(
        Object.entries(options.params).filter(([_, v]) => v !== undefined && v !== null)
      ).toString();
      url += `?${queryString}`;
    }
    return this.request<T>(url, { headers: options.headers });
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: "DELETE" });
  }

  async patch<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  }
}

export const apiService = new ApiService();
