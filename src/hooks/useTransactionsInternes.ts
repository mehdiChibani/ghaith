import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { transactionInterneService } from '@/services/transactionInterne.service';
import { toast } from '@/hooks/use-toast';
import type { TransactionInterne } from '@/types/backend.types';
import { useAuthToken } from './useAuthToken';

export const useTransactionsInternes = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['transactions-internes'],
    queryFn: () => transactionInterneService.getTransactionsInternes(),
    enabled: !!token,
  });
};

export const useTransactionsInternesByPeriode = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['transactions-internes', 'periode'],
    queryFn: () => transactionInterneService.getTransactionsInternesByPeriode(),
    enabled: !!token,
  });
};

export const useTransactionsInternesByCentre = (periode?: string) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['transactions-internes', periode],
    queryFn: () => transactionInterneService.getTransactionsInternesByCentre(),
    enabled: !!token,
  });
};

export const useTransactionInterne = (id: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['transactions-internes', id],
    queryFn: () => transactionInterneService.getTransactionInterneById(id),
    enabled: !!token && !!id,
  });
};

export const useCreateTransactionInterne = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Omit<TransactionInterne, 'id'>) =>
      transactionInterneService.createTransactionInterne(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions-internes'] });
      toast.success('Transaction interne créée avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useUpdateTransactionInterne = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<TransactionInterne> }) =>
      transactionInterneService.updateTransactionInterne(id, payload),
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: ['transactions-internes', id] });
      const previousData = queryClient.getQueryData(['transactions-internes', id]);
      
      queryClient.setQueryData(['transactions-internes', id], (old: TransactionInterne) => ({
        ...old,
        ...payload,
      }));

      return { previousData };
    },
    onError: (error: Error, _, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(['transactions-internes'], context.previousData);
      }
      toast.error(`Erreur: ${error.message}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions-internes'] });
      toast.success('Transaction interne mise à jour avec succès');
    },
  });
};

export const useDeleteTransactionInterne = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => transactionInterneService.deleteTransactionInterne(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions-internes'] });
      toast.success('Transaction interne supprimée avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useValidateTransactionInterne = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, commentaire }: { id: number; commentaire?: string }) =>
      transactionInterneService.validateTransactionInterne(id, commentaire),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions-internes'] });
      toast.success('Transaction validée avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useRejectTransactionInterne = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, commentaire }: { id: number; commentaire: string }) =>
      transactionInterneService.rejectTransactionInterne(id, commentaire),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions-internes'] });
      toast.success('Transaction rejetée');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};
