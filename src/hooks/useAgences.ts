import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { agenceService } from '@/services/agence.service';
import { toast } from '@/hooks/use-toast';
import type { Agence } from '@/types/backend.types';
import { useAuthToken } from './useAuthToken';

export const useAgences = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['agences'],
    queryFn: () => agenceService.getAgences(),
    enabled: !!token,
  });
};

export const useAgencesByProvince = (provinceId: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['agences', provinceId],
    queryFn: () => agenceService.getAgencesByProvince(provinceId),
    enabled: !!token && !!provinceId,
  });
};

export const useAgence = (id: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['agences', id],
    queryFn: () => agenceService.getAgenceById(id),
    enabled: !!token && !!id,
  });
};

export const useAgenceOfCentre = (id: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['agences', 'centre', id],
    queryFn: () => agenceService.getAgenceOfCentre(id),
    enabled: !!token && !!id,
  });
};


export const useAgenceDashboardStats = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['agences', 'dashboard'],
    queryFn: () => agenceService.getDashboardStats(),
    enabled: !!token,
  });
};

export const useAgenceStatsById = (id: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['centres', id, 'stats'],
    queryFn: () => agenceService.getAgenceStatsById(id),
    enabled: !!token && !!id,
  });
};

export const useAgencesStatsList = (provinceId?: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['agences', 'dashboard', provinceId],
    queryFn: () => agenceService.getAgenceStatsList(provinceId),
    enabled: !!token,
  });
};

export const useAgenceCentres = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['agences', 'centres'],
    queryFn: () => agenceService.getCentres(),
    enabled: !!token,
  });
};

export const useAgenceRelevesEnAttente = (page = 1, limit = 10) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['agences', 'releves-attente', page, limit],
    queryFn: () => agenceService.getRelevesEnAttente(page, limit),
    enabled: !!token,
  });
};

export const useValidateReleve = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ releveId, statut, commentaire }: { 
      releveId: string; 
      statut: 'valide' | 'rejete'; 
      commentaire?: string 
    }) => agenceService.validerReleve(releveId, statut, commentaire),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agences'] });
      toast.success('Relevé validé avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useCreateAgence = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Omit<Agence, 'id'>) =>
      agenceService.createAgence(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agences'] });
      toast.success('Agence créée avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useUpdateAgence = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<Agence> }) =>
      agenceService.updateAgence(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agences'] });
      toast.success('Agence mise à jour avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useDeleteAgence = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => agenceService.deleteAgence(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agences'] });
      toast.success('Agence supprimée avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};
