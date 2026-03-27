import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ressourceService } from '@/services/ressource.service';
import { toast } from '@/hooks/use-toast';
import type { Ressource } from '@/types/backend.types';
import { useAuthToken } from './useAuthToken';

export const useRessources = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['ressources'],
    queryFn: () => ressourceService.getAllRessources(),
    enabled: !!token,
  });
};

export const useRessource = (id: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['ressources', id],
    queryFn: () => ressourceService.getRessourceById(id),
    enabled: !!token && !!id,
  });
};

export const useCreateRessource = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Omit<Ressource, 'id'>) =>
      ressourceService.createRessource(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ressources'] });
      toast.success('Ressource créée avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useUpdateRessource = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<Ressource> }) =>
      ressourceService.updateRessource(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ressources'] });
      toast.success('Ressource mise à jour avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const usePatchRessourceLocation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, geom }: { id: number; geom: { type: string; coordinates: number[] } }) =>
      ressourceService.patchRessourceLocation(id, geom),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ressources"] });
      toast.success("Position de la ressource mise à jour");
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useDeleteRessource = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => ressourceService.deleteRessource(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ressources'] });
      toast.success('Ressource supprimée avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};
