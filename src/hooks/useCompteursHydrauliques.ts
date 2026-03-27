import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { compteurHydrauliqueService } from '@/services/compteurHydraulique.service';
import { toast } from '@/hooks/use-toast';
import type { CptHydraulique } from '@/types/backend.types';
import type { CreateCptHydrauliquePayload } from '@/services/compteurHydraulique.service';
import { useAuthToken } from './useAuthToken';

export const useCompteursHydrauliques = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['compteurs-hydrauliques'],
    queryFn: () => compteurHydrauliqueService.getAllCompteursHydrauliques(),
    enabled: !!token,
  });
};

export const useCompteurHydraulique = (id: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['compteurs-hydrauliques', id],
    queryFn: () => compteurHydrauliqueService.getCompteurHydrauliqueById(id),
    enabled: !!token && !!id,
  });
};

export const useCreateCompteurHydraulique = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateCptHydrauliquePayload) =>
      compteurHydrauliqueService.createCompteurHydraulique(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['compteurs-hydrauliques'] });
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useUpdateCompteurHydraulique = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<CptHydraulique> }) =>
      compteurHydrauliqueService.updateCompteurHydraulique(id, payload),
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: ['compteurs-hydrauliques', id] });
      const previousData = queryClient.getQueryData(['compteurs-hydrauliques', id]);
      
      queryClient.setQueryData(['compteurs-hydrauliques', id], (old: CptHydraulique) => ({
        ...old,
        ...payload,
      }));

      return { previousData };
    },
    onError: (error: Error, _, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(['compteurs-hydrauliques'], context.previousData);
      }
      toast.error(`Erreur: ${error.message}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['compteurs-hydrauliques'] });
    },
  });
};

export const usePatchCompteurHydrauliqueLocation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, geom }: { id: number; geom: { type: string; coordinates: number[] } }) =>
      compteurHydrauliqueService.patchCompteurHydrauliqueLocation(id, geom),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['compteurs-hydrauliques'] });
      toast.success('Position du compteur hydraulique mise à jour');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useDeleteCompteurHydraulique = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => compteurHydrauliqueService.deleteCompteurHydraulique(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['compteurs-hydrauliques'] });
      toast.success('Compteur hydraulique supprimé avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};
