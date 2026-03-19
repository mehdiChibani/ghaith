// Service API pour communiquer avec le backend Express
// À configurer avec votre URL backend

const getApiBaseUrl = () =>
  localStorage.getItem("api_base_url") ||
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:3006/api/v1";

class ApiService {
  private token: string | null = null;

  constructor() {
    // Récupérer le token du localStorage si disponible
    this.token = localStorage.getItem('auth_token');
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('auth_token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('auth_token');
  }

  private getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    };

    try {
      const response = await fetch(`${getApiBaseUrl()}${endpoint}`, {
        ...options,
        headers,
      });

      if (!response.ok) {
        if (response.status === 401) {
          // Token expiré ou invalide
          this.clearToken();
          window.location.href = '/login';
          throw new Error('Session expirée. Veuillez vous reconnecter.');
        }
        const error = await response.json();
        throw new Error(error.message || 'Une erreur est survenue');
      }

      return response.json();
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Erreur de connexion au serveur');
    }
  }

  // Méthodes HTTP
  async get<T>(
    endpoint: string,
    options: { params?: Record<string, any>; headers?: HeadersInit } = {}
  ): Promise<T> {
    // Build query string if params exist
    let url = endpoint;
    if (options.params) {
      const queryString = new URLSearchParams(
        Object.entries(options.params).filter(([_, v]) => v !== undefined && v !== null)
      ).toString();
      url += `?${queryString}`;
    }

    // Call your existing request
    return this.request<T>(url, { headers: options.headers });
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'DELETE',
    });
  }

  async patch<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
  }
}

export const apiService = new ApiService();
