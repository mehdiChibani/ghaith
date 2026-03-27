import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { releveEnergieService } from '@/services/releveEnergie.service';
import { toast } from '@/hooks/use-toast';
import type { ReleveEnergie } from '@/types/backend.types';
import { useAuthToken } from './useAuthToken';

export const useRelevesEnergie = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['releves-energie'],
    queryFn: () => releveEnergieService.getRelevesEnergie(),
    enabled: !!token,
  });
};

export const useRelevesEnergieByPeriode = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['releves-energie', 'periode'],
    queryFn: () => releveEnergieService.getRelevesEnergieByPeriode(),
    enabled: !!token,
  });
};

export const useReleveEnergie = (id: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['releves-energie', id],
    queryFn: () => releveEnergieService.getReleveEnergieById(id),
    enabled: !!token && !!id,
  });
};

export const useCreateReleveEnergie = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Omit<ReleveEnergie, 'id'>) =>
      releveEnergieService.createReleveEnergie(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['releves-energie'] });
      toast.success('Relevé énergie créé avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useUpdateReleveEnergie = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<ReleveEnergie> }) =>
      releveEnergieService.updateReleveEnergie(id, payload),
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: ['releves-energie', id] });
      const previousData = queryClient.getQueryData(['releves-energie', id]);
      
      queryClient.setQueryData(['releves-energie', id], (old: ReleveEnergie) => ({
        ...old,
        ...payload,
      }));

      return { previousData };
    },
    onError: (error: Error, _, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(['releves-energie'], context.previousData);
      }
      toast.error(`Erreur: ${error.message}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['releves-energie'] });
      toast.success('Relevé énergie mis à jour avec succès');
    },
  });
};

export const useDeleteReleveEnergie = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => releveEnergieService.deleteReleveEnergie(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['releves-energie'] });
      toast.success('Relevé énergie supprimé avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useSubmitReleveEnergie = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => releveEnergieService.submitReleveEnergie(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['releves-energie'] });
      toast.success('Relevé soumis avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useValidateReleveEnergie = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, commentaire }: { id: number; commentaire?: string }) =>
      releveEnergieService.validateReleveEnergie(id, commentaire),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['releves-energie'] });
      toast.success('Relevé validé avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useRejectReleveEnergie = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, commentaire }: { id: number; commentaire: string }) =>
      releveEnergieService.rejectReleveEnergie(id, commentaire),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['releves-energie'] });
      toast.success('Relevé rejeté');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};
