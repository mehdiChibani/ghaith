export interface Province {
  id: number;
  codeProvince: string;
  nomProvince: string;
  geom: any | null;
}

export interface Agence {
  id: number;
  codeAgence: string;
  nomAgence: string;
  geom: any | null;
  provinceId: number;
}

export interface Commune {
  id: number;
  nomCommune: string;
  codeCommune: string;
  typeCommune: string;
  geom: any | null;
  agenceId: number;
}

export interface Centre {
  id: number;
  codeCentre: string;
  nomCentre: string;
  typeCentre: string;
  geom: any | null;
  communeId: number;
}

export interface Secteur {
  id: number;
  codeSecteur: string;
  nomSecteur: string;
  lineraireReseau: number | null;
  nombreBranchements: number | null;
  statut: string;
  geom: any | null;
  centreId: number;
}

export interface Abonnes {
  id: number;
  categorie: string;
  effectif: number;
  volumeConsomme: number | null;
  createdAt: string | null;
  secteurId: number;
  periodeId: number;
}

export interface Utilisateur {
  id: number;
  matricule: string;
  nom: string;
  prenom: string;
  password: string;
  email: string;
  profil: string;
  entiteId: number;
  nomEntite: string;
  lastLogin: string;
}

export interface Installation {
  id: number;
  centreId: number;
  codeInstallation: string;
  libelleInstallation: string;
  typeInstallation: string;
  nature: string | null;
  dateMiseService?: string | null;
  debitEquipe?: number | null;
  statut: string;
  geom: any | null;
  ressourceId?: number | null;
}

export interface Adduction {
  id: number;
  codeAdduction: string;
  nomAdduction: string;
  typeAdduction: string;
  longueur: number | null;
  diametre: number | null;
  materiau: string | null;
  dateMiseService: string | null;
  ressourceId: number | null;
  statut: string;
  geom: any | null;
  compteurSourceId: number;
  installationId: number | null;
  sorties?: AdductionSortie[];
}

export interface AdductionSortie {
  id: number;
  adductionId: number;
  libelle: string | null;
  compteurSortieId: number;
  positionKm: number;
  ordre: number;
  destination: string | null;
  typeSortie: string | null;
  geom: any | null;
}

export interface CptEnergie {
  id: number;
  installationId: number;
  codeCompteur: string;
  libelleCompteur: string;
  indexPleine: number;
  indexPointe: number;
  indexCreuse: number;
  indexReactive: number;
  typeTension: string;
  typeComptage?: string;
  typeCompteur?: string;
  typeReleve?: string;
  statut?: string;
  fournisseur: string;
  coefficientComptage: number | null;
  numeroSerie: string | null;
  datePose: string | null;
  dateDepose: string | null;
  etat: string;
  geom: any | null;
}

export interface CptHydraulique {
  id: number;
  installationId: number;
  codeCompteur: string;
  libelleCompteur: string;
  typeComptage: string;
  centreDest: number;
  diametre: number | null;
  nature: string | null;
  marque: string | null;
  numeroSerie: string | null;
  datePose: string | null;
  dateReparation: string | null;
  dateDepose: string | null;
  indexDepart: number | null;
  indexMaximal: number | null;
  indexReleve: number | null;
  coefficientComptage: number | null;
  typeReleve: string | null;
  existence: string | null;
  etatCompteur: string | null;
  statut: string;
  geom: any | null;
  adductionId: number | null;
}

export interface GroupeElectropompe {
  id: number;
  cptEnergieId: number;
  ressourceId: number;
  installationId: number;
  codeGroupe: string;
  libelleGroupe: string;
  indexReleve: number;
  debit: number | null;
  hmt: number | null;
  nature: string | null;
  puissance: number | null;
  dateMiseService: string | null;
  dateReforme: string | null;
  statut: string;
  geom: any | null;
}

export interface Reactif {
  id: number;
  installationId: number;
  periodeId: number;
  codeReactif: string;
  nomReactif: string;
  quantiteConsommee: number | null;
  dateUtilisation: string | null;
}

export interface Ressource {
  id: number;
  provinceId: number;
  codeRessource: string;
  typeRessource: string;
  nomRessource: string;
  debitExploitable: number | null;
  diametre: number | null;
  profondeur: number | null;
  capacite: number | null;
  bassinHydrau: string | null;
  statut: string;
  dateService: string | null;
  geom: any | null;
}

export interface Periode {
  id: number;
  annee: number;
  mois: number;
  dateDebut: string;
  dateFin: string;
  statut: string;
  createdAt: string;
}

export interface Pertes {
  id: number;
  volume: number;
  typePerte: string;
  dateDebutIncident: string;
  dateFinIncident: string;
  descriptionIncident: string;
  commentaire: string;
  dureeInterruption: string;
  typeCause: string;
  statutValidation: string;
  justificatifPath: string;
  geom: any | null;
  createdAt: string;
  updatedAt: string;
  centreId: number;
  secteurId: number;
  installationId: number;
  adductionId: number;
  periodeId: number;
  releveParId: number;
  valideParId: number;
  valideParDpId: number | null;
}

export interface ReleveEnergie {
  id: number;
  policeEnergie: string;
  dateReleve: string;
  indexPleine: number;
  indexPointe: number;
  indexCreuse: number;
  indexReactive: number;
  estimation: boolean;
  indexPleineEstim: number;
  indexPointeEstim: number;
  indexCreuseEstim: number;
  indexReactiveEstim: number;
  etatCompteur: string;
  commentaire: string;
  causeAnomalie: string;
  typeReleve: string;
  statut: string;
  createdAt: string;
  centreId: number;
  cptEnergieId: number;
  periodeId: number;
  releveParId: number;
  valideParId: number;
  valideParDpId: number | null;
}

export interface ReleveGEP {
  id: number;
  dateReleve: string;
  indexReleve: number;
  etatGroupe: string;
  nombreHeures: number;
  estimation: boolean;
  heureEstime: number,
  typeReleve: string;
  statut: string;
  createdAt: string;
  centreId: number;
  causeAnomalie: string;
  commentaire: string;
  grpElectropompeId: number;
  periodeId: number;
  releveParId: number;
  valideParId: number;
  valideParDpId: number | null;
}

export interface ReleveHydraulique {
  id: number;
  dateReleve: string;
  indexReleve: number;
  etatCompteur: string;
  volumeCalcule: number;
  estimation: boolean;
  volumeEstime: number;
  causeAnomalie: string;
  commentaire: string;
  typeReleve: string;
  statut: string;
  createdAt: string;
  centreId: number;
  cptHydrauliqueId: number;
  periodeId: number;
  releveParId: number;
  valideParId: number;
  valideParDpId: number | null;
}

export interface DebitNuit {
  id: number;
  installationId: number;
  dateMesure: string;
  duree: number;
  debit: number;
  commentaire: string;
  statut: string;
  centreId: number;
  periodeId: number;
  releveParId: number;
  createdAt: string;
}

export interface TransactionInterne {
  id: number;
  indexReleve: number;
  volumeCede: number;
  dateReleve: string;
  statutValidation: string;
  estimation: boolean;
  volumeEstime: number;
  causeAnomalie: string;
  commentaire: string;
  createdAt: string;
  periodeId: number;
  centreVendeurId: number;
  centreAcheteurId: number;
  valideParId: number;
  valideParDpId: number | null;
}

export interface CentreStats {
  centreId: number;
  rendementReseau: number;
  volumeProduit: number;
  consommationEnergie: number;
  pertesTechniques: number;
}

export interface AgenceStats {
  agenceId: number;
  totalCentres: number;
  totalAbonnes: number;
  rendementMoyen: number;
  releveEnAttente: number;
}

export interface ProvinceStats {
  provinceId: number;
  nombreAgences: number;
  nombreCentres: number;
  nombreAbonnes: number;
  production: number;
  distribution: number;
  pertesTechniques: number;
  rendementProvincial: number;
  relevesEnAttente: number;
  evolutionNN1: number;
}

export interface DRStats {
  provinces: number;
  agences: number;
  centres: number;
  abonnes: number;
  production: number;
  distribution: number;
  pertes: number;
  rendement: number;
  evolution: number;
}

export interface Notification {
  id: number;
  utilisateurId: number;
  titre: string;
  message: string;
  type: 'ALERTE' | 'VALIDATION' | 'SYSTEME' | 'INFO';
  lu: boolean;
  lien: string | null;
  createdAt: string;
}

export interface MessageInterne {
  id: number;
  expediteurId: number;
  destinataireId: number;
  sujet: string;
  contenu: string;
  lu: boolean;
  createdAt: string;
  expediteurNom?: string;
  expediteurPrenom?: string;
  expediteurEntite?: string;
  destinataireNom?: string;
  destinatairePrenom?: string;
  destinataireEntite?: string;
}

// Type aliases for backwards compatibility
export type CompteurEnergie = CptEnergie;
export type CompteurHydraulique = CptHydraulique;
export type CompteurSortie = CptHydraulique; // Assuming same structure
export type PerteTechnique = Pertes;
