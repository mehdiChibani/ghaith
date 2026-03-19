import { apiService } from './api.service';

export type ReportType =
  | 'ACHATS_EAU'
  | 'EFFECTIF_ABONNES'
  | 'INDICATEURS_CONSOMMATION_ENERGIE'
  | 'INDICATEURS_CONSOMMATION_REACTIFS'
  | 'INDICATEURS_PERFORMANCE_ADDUCTIONS'
  | 'PRODUCTION_TRAITEMENT_SIMPLE'
  | 'VOLUMES_DISTRIBUES'
  | 'CESSIONS_EAU'
  | 'REDEVANCES_PRELEVEMENT'
  | 'PERFORMANCE_RESEAUX'
  | 'TAUX_COMPTAGE'
  | 'VENTES';

export type ScopeType = 'CENTRE' | 'AGENCE' | 'DP';

export interface ReportingRequestDTO {
  annee: number;
  moisDepart: number;
  nombreMois: number;
  scopeType: ScopeType;
  scopeId?: number;
}

const getApiBaseUrl = () =>
  localStorage.getItem("api_base_url") ||
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:3006/api/v1";

export const generateReport = async (reportType: ReportType, payload: ReportingRequestDTO): Promise<Blob> => {
  const token = localStorage.getItem('auth_token');
  
  const response = await fetch(`${getApiBaseUrl()}/reporting/generate/${reportType}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    if (response.status === 403) {
      throw new Error('Vous n\'avez pas les autorisations nécessaires pour générer ce rapport');
    }
    if (response.status === 400) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || 'Paramètres invalides');
    }
    if (response.status === 401) {
      throw new Error('Session expirée. Veuillez vous reconnecter.');
    }
    throw new Error('Erreur lors de la génération du rapport');
  }

  return response.blob();
};

// Map French labels to backend enum values
export const reportTypeLabels: Record<ReportType, string> = {
  PRODUCTION_TRAITEMENT_SIMPLE: 'Production par Traitement Simple',
  VOLUMES_DISTRIBUES: 'Volumes Distribués',
  EFFECTIF_ABONNES: 'Effectif Abonnés',
  INDICATEURS_CONSOMMATION_ENERGIE: "Indicateurs de Consommation d'Energie",
  INDICATEURS_PERFORMANCE_ADDUCTIONS: 'Indicateurs de Performance des Adductions',
  PERFORMANCE_RESEAUX: 'Indicateurs des Performances des Réseaux',
  TAUX_COMPTAGE: 'Taux de Comptage',
  VENTES: 'Ventes',
  CESSIONS_EAU: "Cessions d'Eau",
  ACHATS_EAU: "Achats d'Eau",
  INDICATEURS_CONSOMMATION_REACTIFS: 'Indicateurs de Consommation de tous les Réactifs',
  REDEVANCES_PRELEVEMENT: 'Redevances de Prélèvement - Bassin Hydraulique',
};

export const reportTypes = Object.entries(reportTypeLabels).map(([value, label]) => ({
  value: value as ReportType,
  label,
}));

export const rapportService = {
  generateReport,
};
