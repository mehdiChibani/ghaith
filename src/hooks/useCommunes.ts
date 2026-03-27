import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { communeService } from '@/services/commune.service';
import type { Commune } from '@/types/backend.types';
import { useAuthToken } from './useAuthToken';
import { toast } from '@/hooks/use-toast';

export const useCommunes = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['communes'],
    queryFn: () => communeService.getAll(),
    enabled: !!token,
  });
};

export const useCommune = (id: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['communes', id],
    queryFn: () => communeService.getById(id),
    enabled: !!token && !!id,
  });
};

export const useCommunesByAgence = (agenceId: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['communes', 'agence', agenceId],
    queryFn: () => communeService.getByAgence(agenceId),
    enabled: !!token && !!agenceId,
  });
};

export const useCreateCommune = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<Commune, 'id'>) => communeService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communes'] });
      toast.success('Commune créée avec succès');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Erreur lors de la création');
    },
  });
};

export const useUpdateCommune = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<Commune> }) =>
      communeService.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communes'] });
      toast.success('Commune mise à jour avec succès');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Erreur lors de la mise à jour');
    },
  });
};

export const useDeleteCommune = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => communeService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communes'] });
      toast.success('Commune supprimée avec succès');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Erreur lors de la suppression');
    },
  });
};
