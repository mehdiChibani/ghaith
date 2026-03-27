import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { releveHydrauliqueService } from '@/services/releveHydraulique.service';
import { toast } from '@/hooks/use-toast';
import type { ReleveHydraulique } from '@/types/backend.types';
import { useAuthToken } from './useAuthToken';

export const useRelevesHydrauliques = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['releves-hydrauliques'],
    queryFn: () => releveHydrauliqueService.getRelevesHydrauliques(),
    enabled: !!token,
  });
};

export const useRelevesHydrauliquesByPeriode = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['releves-hydrauliques', 'periode'],
    queryFn: () => releveHydrauliqueService.getRelevesHydrauliquesByPeriode(),
    enabled: !!token,
  });
};


export const useReleveHydraulique = (id: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['releves-hydrauliques', id],
    queryFn: () => releveHydrauliqueService.getReleveHydrauliqueById(id),
    enabled: !!token && !!id,
  });
};

export const useCreateReleveHydraulique = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Omit<ReleveHydraulique, 'id'>) =>
      releveHydrauliqueService.createReleveHydraulique(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['releves-hydrauliques'] });
      toast.success('Relevé hydraulique créé avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useUpdateReleveHydraulique = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<ReleveHydraulique> }) =>
      releveHydrauliqueService.updateReleveHydraulique(id, payload),
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: ['releves-hydrauliques', id] });
      const previousData = queryClient.getQueryData(['releves-hydrauliques', id]);
      
      queryClient.setQueryData(['releves-hydrauliques', id], (old: ReleveHydraulique) => ({
        ...old,
        ...payload,
      }));

      return { previousData };
    },
    onError: (error: Error, _, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(['releves-hydrauliques'], context.previousData);
      }
      toast.error(`Erreur: ${error.message}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['releves-hydrauliques'] });
      toast.success('Relevé hydraulique mis à jour avec succès');
    },
  });
};

export const useDeleteReleveHydraulique = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => releveHydrauliqueService.deleteReleveHydraulique(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['releves-hydrauliques'] });
      toast.success('Relevé hydraulique supprimé avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useSubmitReleveHydraulique = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => releveHydrauliqueService.submitReleveHydraulique(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['releves-hydrauliques'] });
      toast.success('Relevé soumis avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useValidateReleveHydraulique = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, commentaire }: { id: number; commentaire?: string }) =>
      releveHydrauliqueService.validateReleveHydraulique(id, commentaire),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['releves-hydrauliques'] });
      toast.success('Relevé validé avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useRejectReleveHydraulique = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, commentaire }: { id: number; commentaire: string }) =>
      releveHydrauliqueService.rejectReleveHydraulique(id, commentaire),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['releves-hydrauliques'] });
      toast.success('Relevé rejeté');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};
