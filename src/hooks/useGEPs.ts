import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { gepService } from '@/services/gep.service';
import { toast } from '@/hooks/use-toast';
import type { GroupeElectropompe } from '@/types/backend.types';
import type { CreateGEPPayload } from '@/services/gep.service';
import { useAuthToken } from './useAuthToken';

export const useGEPs = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['geps'],
    queryFn: () => gepService.getAllGEPs(),
    enabled: !!token,
  });
};

export const useGEP = (id: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['geps', id],
    queryFn: () => gepService.getGEPById(id),
    enabled: !!token && !!id,
  });
};

export const useCreateGEP = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateGEPPayload) =>
      gepService.createGEP(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['geps'] });
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useUpdateGEP = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<GroupeElectropompe> }) =>
      gepService.updateGEP(id, payload),
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: ['geps', id] });
      const previousData = queryClient.getQueryData(['geps', id]);
      
      queryClient.setQueryData(['geps', id], (old: GroupeElectropompe) => ({
        ...old,
        ...payload,
      }));

      return { previousData };
    },
    onError: (error: Error, _, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(['geps'], context.previousData);
      }
      toast.error(`Erreur: ${error.message}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['geps'] });
      toast.success('GEP mis à jour avec succès');
    },
  });
};

export const usePatchGEPLocation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, geom }: { id: number; geom: { type: string; coordinates: number[] } | null }) =>
      gepService.patchGEPLocation(id, geom),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['geps'] });
      toast.success('Position du GEP mise à jour');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useDeleteGEP = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => gepService.deleteGEP(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['geps'] });
      toast.success('GEP supprimé avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};
