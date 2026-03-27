import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { compteurEnergieService } from '@/services/compteurEnergie.service';
import { toast } from '@/hooks/use-toast';
import type { CptEnergie } from '@/types/backend.types';
import type { CreateCptEnergiePayload } from '@/services/compteurEnergie.service';
import { useAuthToken } from './useAuthToken';

export const useCompteursEnergie = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['compteurs-energie'],
    queryFn: () => compteurEnergieService.getAllCompteursEnergie(),
    enabled: !!token,
  });
};

export const useCompteurEnergie = (id: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['compteurs-energie', id],
    queryFn: () => compteurEnergieService.getCompteurEnergieById(id),
    enabled: !!token && !!id,
  });
};

export const useCreateCompteurEnergie = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateCptEnergiePayload) =>
      compteurEnergieService.createCompteurEnergie(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['compteurs-energie'] });
      toast.success('Compteur énergie créé avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useUpdateCompteurEnergie = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<CptEnergie> }) =>
      compteurEnergieService.updateCompteurEnergie(id, payload),
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: ['compteurs-energie', id] });
      const previousData = queryClient.getQueryData(['compteurs-energie', id]);
      
      queryClient.setQueryData(['compteurs-energie', id], (old: CptEnergie) => ({
        ...old,
        ...payload,
      }));

      return { previousData };
    },
    onError: (error: Error, _, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(['compteurs-energie'], context.previousData);
      }
      toast.error(`Erreur: ${error.message}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['compteurs-energie'] });
      toast.success('Compteur énergie mis à jour avec succès');
    },
  });
};

export const usePatchCompteurEnergieLocation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, geom }: { id: number; geom: { type: string; coordinates: number[] } }) =>
      compteurEnergieService.patchCompteurEnergieLocation(id, geom),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['compteurs-energie'] });
      toast.success('Position du compteur énergie mise à jour');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useDeleteCompteurEnergie = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => compteurEnergieService.deleteCompteurEnergie(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['compteurs-energie'] });
      toast.success('Compteur énergie supprimé avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};
