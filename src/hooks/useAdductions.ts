import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adductionService } from '@/services/adduction.service';
import { toast } from '@/hooks/use-toast';
import type { Adduction } from '@/types/backend.types';
import type { CreateAdductionPayload } from '@/services/adduction.service';
import { useAuthToken } from './useAuthToken';

export const useAdductions = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['adductions'],
    queryFn: () => adductionService.getAllAdductions(),
    enabled: !!token,
  });
};

export const useAdduction = (id: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['adductions', id],
    queryFn: () => adductionService.getAdductionById(id),
    enabled: !!token && !!id,
  });
};

export const useCreateAdduction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateAdductionPayload) =>
      adductionService.createAdduction(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adductions'] });
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useUpdateAdduction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<Adduction> }) =>
      adductionService.updateAdduction(id, payload),
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: ['adductions', id] });
      const previousData = queryClient.getQueryData(['adductions', id]);
      
      queryClient.setQueryData(['adductions', id], (old: Adduction) => ({
        ...old,
        ...payload,
      }));

      return { previousData };
    },
    onError: (error: Error, _, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(['adductions'], context.previousData);
      }
      toast.error(`Erreur: ${error.message}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adductions'] });
      toast.success('Adduction mise à jour avec succès');
    },
  });
};

export const usePatchAdductionLocation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, geom }: { id: number; geom: { type: string; coordinates: number[][] } }) =>
      adductionService.patchAdductionLocation(id, geom),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adductions'] });
      toast.success('Tracé de l\'adduction mis à jour');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useDeleteAdduction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => adductionService.deleteAdduction(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adductions'] });
      toast.success('Adduction supprimée avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};