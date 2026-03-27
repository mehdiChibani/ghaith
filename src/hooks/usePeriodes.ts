import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { periodeService } from '@/services/periode.service';
import { toast } from '@/hooks/use-toast';
import type { Periode } from '@/types/backend.types';
import type { CreatePeriodePayload } from '@/services/periode.service';
import { useAuthToken } from './useAuthToken';

export const usePeriodes = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['periodes'],
    queryFn: () => periodeService.getAllPeriodes(),
    enabled: !!token,
  });
};

export const usePeriode = (id: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['periodes', id],
    queryFn: () => periodeService.getPeriodeById(id),
    enabled: !!token && !!id,
  });
};

export const usePeriodeActive = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['periode-active'],
    queryFn: async () => {
      const periodes = await periodeService.getAllPeriodes();
      return periodes.find(p => p.statut === 'ACTIVE') || periodes[0];
    },
    enabled: !!token,
  });
};

export const useCreatePeriode = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreatePeriodePayload) =>
      periodeService.createPeriode(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['periodes'] });
      toast.success('Période créée avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useUpdatePeriode = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<Periode> }) =>
      periodeService.updatePeriode(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['periodes'] });
      queryClient.invalidateQueries({ queryKey: ['periode-active'] });
      toast.success('Période mise à jour avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useDeletePeriode = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => periodeService.deletePeriode(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['periodes'] });
      toast.success('Période supprimée avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useCloturerPeriode = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () =>
      periodeService.cloturerPeriode(),
    onSuccess: () => {
      toast.success('Période clôturée avec succès');
      queryClient.invalidateQueries({ queryKey: ['periode-active'] });
      queryClient.invalidateQueries({ queryKey: ['periodes'] });
    },
    onError: () => {
      toast.error('Erreur lors de la clôture de la période');
    },
  });
};
