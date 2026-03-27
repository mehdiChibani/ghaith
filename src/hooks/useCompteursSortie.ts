import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adductionSortieService } from '@/services/adductionSortie.service';
import { toast } from '@/hooks/use-toast';
import type { AdductionSortie } from '@/types/backend.types';
import type { CreateAdductionSortiePayload } from '@/services/adductionSortie.service';
import { useAuthToken } from './useAuthToken';

export const useCompteursSortie = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['adduction-sorties'],
    queryFn: () => adductionSortieService.getAllAdductionSorties(),
    enabled: !!token,
  });
};

export const useCompteurSortie = (id: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['adduction-sorties', id],
    queryFn: () => adductionSortieService.getAdductionSortieById(id),
    enabled: !!token && !!id,
  });
};

export const useCreateCompteurSortie = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateAdductionSortiePayload) =>
      adductionSortieService.createAdductionSortie(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adduction-sorties'] });
      toast.success('Sortie adduction créée avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useUpdateCompteurSortie = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<AdductionSortie> }) =>
      adductionSortieService.updateAdductionSortie(id, payload),
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: ['adduction-sorties', id] });
      const previousData = queryClient.getQueryData(['adduction-sorties', id]);
      
      queryClient.setQueryData(['adduction-sorties', id], (old: AdductionSortie) => ({
        ...old,
        ...payload,
      }));

      return { previousData };
    },
    onError: (error: Error, _, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(['adduction-sorties'], context.previousData);
      }
      toast.error(`Erreur: ${error.message}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adduction-sorties'] });
      toast.success('Sortie adduction mise à jour avec succès');
    },
  });
};

export const useDeleteCompteurSortie = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => adductionSortieService.deleteAdductionSortie(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adduction-sorties'] });
      toast.success('Sortie adduction supprimée avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};
