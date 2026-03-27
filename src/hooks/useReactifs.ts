import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reactifService } from '@/services/reactif.service';
import { toast } from '@/hooks/use-toast';
import type { Reactif } from '@/types/backend.types';
import type { CreateReactifPayload } from '@/services/reactif.service';
import { useAuthToken } from './useAuthToken';

export const useReactifs = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['reactifs'],
    queryFn: () => reactifService.getAllReactifs(),
    enabled: !!token,
  });
};

export const useReactif = (id: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['reactifs', id],
    queryFn: () => reactifService.getReactifById(id),
    enabled: !!token && !!id,
  });
};

export const useCreateReactif = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateReactifPayload) =>
      reactifService.createReactif(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reactifs'] });
      toast.success('Réactif créé avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useUpdateReactif = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<Reactif> }) =>
      reactifService.updateReactif(id, payload),
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: ['reactifs', id] });
      const previousData = queryClient.getQueryData(['reactifs', id]);
      
      queryClient.setQueryData(['reactifs', id], (old: Reactif) => ({
        ...old,
        ...payload,
      }));

      return { previousData };
    },
    onError: (error: Error, _, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(['reactifs'], context.previousData);
      }
      toast.error(`Erreur: ${error.message}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reactifs'] });
      toast.success('Réactif mis à jour avec succès');
    },
  });
};

export const useDeleteReactif = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => reactifService.deleteReactif(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reactifs'] });
      toast.success('Réactif supprimé avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};
