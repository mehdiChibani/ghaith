import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { debitNuitService } from '@/services/debitNuit.service';
import { toast } from '@/hooks/use-toast';
import type { DebitNuit } from '@/types/backend.types';
import { useAuthToken } from './useAuthToken';

export const useDebitsNuit = (periode?: string) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['debits-nuit', periode],
    queryFn: () => debitNuitService.getDebitsNuit(periode),
    enabled: !!token,
  });
};

export const useDebitNuit = (id: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['debits-nuit', id],
    queryFn: () => debitNuitService.getDebitNuitById(id),
    enabled: !!token && !!id,
  });
};

export const useCreateDebitNuit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Omit<DebitNuit, 'id'>) =>
      debitNuitService.createDebitNuit(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['debits-nuit'] });
      toast.success('Débit de nuit créé avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useUpdateDebitNuit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<DebitNuit> }) =>
      debitNuitService.updateDebitNuit(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['debits-nuit'] });
      toast.success('Débit de nuit mis à jour avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useDeleteDebitNuit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => debitNuitService.deleteDebitNuit(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['debits-nuit'] });
      toast.success('Débit de nuit supprimé avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};
