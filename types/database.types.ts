// Re-export all types from backend.types.ts for backwards compatibility
export * from "./backend.types";

// Auth types
export interface LoginCredentials {
  matricule: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: import("./backend.types").Utilisateur;
}

export type UserProfile = "CENTRE" | "AGENCE" | "DP" | "DR_EXPLOITATION" | "DR_ADMINISTRATION";
