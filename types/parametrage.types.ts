export interface LicenseInfo {
  id?: number;
  serveur: string;
  instance: string;
  version: string;
  oracle: string;
  identifiant: string;
  dateExpiration: string;
  statut: 'active' | 'expirée' | 'proche_expiration';
  createdAt?: string;
}

export interface PasswordResetRequest {
  id: number;
  matricule: string;
  email: string;
  nom: string;
  prenom: string;
  requestDate: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export interface CreateLicenseDTO {
  serveur: string;
  instance: string;
  version: string;
  oracle: string;
  identifiant: string;
  dateExpiration: string;
}

export interface ProcessPasswordResetDTO {
  requestId: number;
  newPassword: string;
  action: 'approve' | 'reject';
}

// Nomenclature types
export type NomenclatureCategory = 
  | 'types_pertes'
  | 'types_ressources'
  | 'types_installation'
  | 'types_adduction'
  | 'natures_gep'
  | 'types_comptage_hydraulique'
  | 'types_comptage_energie';

export interface NomenclatureItem {
  id: number;
  code: string;
  libelle: string;
  description?: string;
  actif: boolean;
  ordre?: number;
  categorie: NomenclatureCategory;
}

export interface CreateNomenclatureDTO {
  code: string;
  libelle: string;
  description?: string;
  categorie: NomenclatureCategory;
}

export interface UpdateNomenclatureDTO {
  code?: string;
  libelle?: string;
  description?: string;
  actif?: boolean;
  ordre?: number;
}

export interface CreatePasswordResetRequestDTO {
  matricule: string;
  email: string;
}