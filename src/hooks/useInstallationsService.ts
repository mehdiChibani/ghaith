import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { installationService } from '@/services/installation.service';
import { toast } from '@/hooks/use-toast';
import type { Installation } from '@/types/backend.types';
import { useAuthToken } from './useAuthToken';

export const useInstallationsService = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['installations'],
    queryFn: () => installationService.getInstallations(),
    enabled: !!token,
  });
};

export const useInstallationService = (id: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['installations', id],
    queryFn: () => installationService.getInstallationById(id),
    enabled: !!token && !!id,
  });
};

export const useCreateInstallation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Omit<Installation, 'id' | 'createdAt'>) =>
      installationService.createInstallation(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['installations'] });
      toast.success('Installation créée avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useUpdateInstallation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<Installation> }) =>
      installationService.updateInstallation(id, payload),
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: ['installations', id] });
      const previousData = queryClient.getQueryData(['installations', id]);
      
      queryClient.setQueryData(['installations', id], (old: Installation) => ({
        ...old,
        ...payload,
      }));

      return { previousData };
    },
    onError: (error: Error, _, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(['installations'], context.previousData);
      }
      toast.error(`Erreur: ${error.message}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['installations'] });
      toast.success('Installation mise à jour avec succès');
    },
  });
};

export const usePatchInstallationLocation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, geom }: { id: number; geom: { type: string; coordinates: number[] } }) =>
      installationService.patchInstallationLocation(id, geom),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['installations'] });
      toast.success('Position de l\'installation mise à jour');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useDeleteInstallation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => installationService.deleteInstallation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['installations'] });
      toast.success('Installation supprimée avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};
