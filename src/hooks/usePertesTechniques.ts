import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { perteTechniqueService } from '@/services/perteTechnique.service';
import { toast } from '@/hooks/use-toast';
import type { Pertes } from '@/types/backend.types';
import type { CreatePertesPayload } from '@/services/perteTechnique.service';
import { useAuthToken } from './useAuthToken';

export const usePertesTechniques = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['pertes-techniques'],
    queryFn: () => perteTechniqueService.getAllPertes(),
    enabled: !!token,
  });
};

export const usePertesTechniquesByPeriode = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['pertes-techniques', 'periode'],
    queryFn: () => perteTechniqueService.getAllPertesByPeriode(),
    enabled: !!token,
  });
};

export const usePerteTechnique = (id: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['pertes-techniques', id],
    queryFn: () => perteTechniqueService.getPerteById(id),
    enabled: !!token && !!id,
  });
};

export const useCreatePerteTechnique = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreatePertesPayload) =>
      perteTechniqueService.createPerte(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pertes-techniques'] });
      toast.success('Perte technique créée avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useUpdatePerteTechnique = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<Pertes> }) =>
      perteTechniqueService.updatePerte(id, payload),
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: ['pertes-techniques', id] });
      const previousData = queryClient.getQueryData(['pertes-techniques', id]);

      queryClient.setQueryData(['pertes-techniques', id], (old: Pertes) => ({
        ...old,
        ...payload,
      }));

      return { previousData };
    },
    onError: (error: Error, _, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(['pertes-techniques'], context.previousData);
      }
      toast.error(`Erreur: ${error.message}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pertes-techniques'] });
      toast.success('Perte technique mise à jour avec succès');
    },
  });
};

export const useUploadJustificatif = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }: { id: number; file: FormData }) =>
      perteTechniqueService.uploadJustificatif(id, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pertes-techniques'] });
      toast.success('Justificatif uploadé avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useDeletePerteTechnique = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => perteTechniqueService.deletePerte(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pertes-techniques'] });
      toast.success('Perte technique supprimée avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useValidatePerteTechnique = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, commentaire }: { id: number; commentaire?: string }) =>
      perteTechniqueService.validatePerte(id, commentaire),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pertes-techniques'] });
      toast.success('Perte technique validée avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useRejectPerteTechnique = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, commentaire }: { id: number; commentaire: string }) =>
      perteTechniqueService.rejectPerte(id, commentaire),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pertes-techniques'] });
      toast.success('Perte technique rejetée');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};
