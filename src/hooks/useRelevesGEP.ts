import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { releveGEPService } from '@/services/releveGEP.service';
import { toast } from '@/hooks/use-toast';
import type { ReleveGEP } from '@/types/backend.types';
import { useAuthToken } from './useAuthToken';

export const useRelevesGEP = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['releves-gep'],
    queryFn: () => releveGEPService.getRelevesGEP(),
    enabled: !!token,
  });
};

export const useRelevesGEPByPeriode = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['releves-gep', 'periode'],
    queryFn: () => releveGEPService.getRelevesGEPByPeriode(),
    enabled: !!token,
  });
};

export const useReleveGEP = (id: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['releves-gep', id],
    queryFn: () => releveGEPService.getReleveGEPById(id),
    enabled: !!token && !!id,
  });
};

export const useCreateReleveGEP = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Omit<ReleveGEP, 'id'>) =>
      releveGEPService.createReleveGEP(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['releves-gep'] });
      toast.success('Relevé GEP créé avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useUpdateReleveGEP = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<ReleveGEP> }) =>
      releveGEPService.updateReleveGEP(id, payload),
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: ['releves-gep', id] });
      const previousData = queryClient.getQueryData(['releves-gep', id]);
      
      queryClient.setQueryData(['releves-gep', id], (old: ReleveGEP) => ({
        ...old,
        ...payload,
      }));

      return { previousData };
    },
    onError: (error: Error, _, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(['releves-gep'], context.previousData);
      }
      toast.error(`Erreur: ${error.message}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['releves-gep'] });
      toast.success('Relevé GEP mis à jour avec succès');
    },
  });
};

export const useDeleteReleveGEP = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => releveGEPService.deleteReleveGEP(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['releves-gep'] });
      toast.success('Relevé GEP supprimé avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useSubmitReleveGEP = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => releveGEPService.submitReleveGEP(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['releves-gep'] });
      toast.success('Relevé soumis avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useValidateReleveGEP = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, commentaire }: { id: number; commentaire?: string }) =>
      releveGEPService.validateReleveGEP(id, commentaire),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['releves-gep'] });
      toast.success('Relevé validé avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useRejectReleveGEP = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, commentaire }: { id: number; commentaire: string }) =>
      releveGEPService.rejectReleveGEP(id, commentaire),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['releves-gep'] });
      toast.success('Relevé rejeté');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};
