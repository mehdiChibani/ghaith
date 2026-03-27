import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { centreService } from '@/services/centre.service';
import { toast } from '@/hooks/use-toast';
import type { Centre } from '@/types/backend.types';
import { useAuthToken } from './useAuthToken';

export const useCentres = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['centres'],
    queryFn: () => centreService.getCentres(),
    enabled: !!token,
  });
};

export const useCentresOfProvince = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['centres'],
    queryFn: () => centreService.getCentresOfProvince(),
    enabled: !!token,
  });
};

export const useCentre = (id: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['centres', id],
    queryFn: () => centreService.getCentreById(id),
    enabled: !!token && !!id,
  });
};

export const useCentreStatsByPeriode = (periode?: string) => { 
  const token = useAuthToken();
  return useQuery({
    queryKey: ['centres', 'stats', periode],
    queryFn: () => centreService.getCentreStats(),
    enabled: !!token,
  });
};

export const useCentreStatsById = (id: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['centres', id, 'stats'],
    queryFn: () => centreService.getCentreStatsById(id),
    enabled: !!token && !!id,
  });
};

export const useCentresStatsList = (id?: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['centres', 'stats', 'list', id],
    queryFn: () => centreService.getCentresStatsList(id),
    enabled: !!token,
  });
};

export const useCreateCentre = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Omit<Centre, 'id' | 'createdAt'>) =>
      centreService.createCentre(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['centres'] });
      toast.success('Centre créé avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useUpdateCentre = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<Centre> }) =>
      centreService.updateCentre(id, payload),
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: ['centres', id] });
      const previousData = queryClient.getQueryData(['centres', id]);

      queryClient.setQueryData(['centres', id], (old: Centre) => ({
        ...old,
        ...payload,
      }));

      return { previousData };
    },
    onError: (error: Error, _, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(['centres'], context.previousData);
      }
      toast.error(`Erreur: ${error.message}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['centres'] });
      toast.success('Centre mis à jour avec succès');
    },
  });
};

export const useDeleteCentre = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => centreService.deleteCentre(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['centres'] });
      toast.success('Centre supprimé avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};
