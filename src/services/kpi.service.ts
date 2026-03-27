import { apiService } from "./api.service";

export type EntityType = "centre" | "agence" | "province";

export interface EntityKPIs {
  // 1. Rendement Global des Réseaux
  rendementGlobalReseaux: number;
  // 2. Rendement des Adductions
  rendementAdductions: number;
  // 3. Taux de Comptage
  tauxComptage: number;
  // 4. Ratio Énergétique (kWh/m³)
  ratioEnergetique: number;
  // 5. Indice Linéaire de Pertes (ILP)
  indiceLineairePertes: number;
  // 6. Indice Linéaire de Consommation (ILC)
  indiceLineaireConsommation: number;
  // 7. Performance des Forages SRM
  performanceForagesSRM: number;
  // 8. Équilibre des Flux Internes
  equilibreFluxInternes: number;
  // 9. Densité d'Abonnés
  densiteAbonnes: number;
  // 10. Croissance de la Clientèle
  croissanceClientele: number;
  // 11. Efficacité des Transactions Internes
  efficaciteTransactionsInternes: number;
  // 12. Taux d'Utilisation des Installations
  tauxUtilisationInstallations: number;
  // 13. Ratio des Pertes Techniques
  ratioPertesTechniques: number;
}

export interface KPIEvolutionPoint {
  mois: string;
  rendementGlobal: number;
  ratioEnergetique: number;
  tauxComptage: number;
}

export interface KPIEvolutionResponse {
  data: KPIEvolutionPoint[];
  entityType: EntityType;
  entityId: number;
}

class KpiService {
  async getKPIs(entityType: EntityType, entityId: number): Promise<EntityKPIs> {
    return apiService.get<EntityKPIs>(`/${entityType}s/${entityId}/kpis`);
  }

  async getKPIsPeriodeN1(entityType: EntityType, entityId: number): Promise<EntityKPIs> {
    return apiService.get<EntityKPIs>(`/${entityType}s/${entityId}/kpis/periode-1`);
  }

  async getKPIEvolution(entityType: EntityType, entityId: number): Promise<KPIEvolutionResponse> {
    return apiService.get<KPIEvolutionResponse>(`/${entityType}s/${entityId}/kpis/evolution`);
  }
}

export const kpiService = new KpiService();