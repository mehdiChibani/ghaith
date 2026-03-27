import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { utilisateurService } from '@/services/utilisateur.service';
import { toast } from '@/hooks/use-toast';
import type { Utilisateur } from '@/types/backend.types';
import { useAuthToken } from './useAuthToken';

export const useUtilisateurs = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['utilisateurs'],
    queryFn: () => utilisateurService.getUtilisateurs(),
    enabled: !!token,
  });
};

export const useUtilisateur = (id: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['utilisateurs', id],
    queryFn: () => utilisateurService.getUtilisateurById(id),
    enabled: !!token && !!id,
  });
};

export const useUtilisateurByMatricule = (matricule: string) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['utilisateurs', 'matricule', matricule],
    queryFn: () => utilisateurService.getUtilisateurByMatricule(matricule),
    enabled: !!token && !!matricule,
  });
};

export const useCreateUtilisateur = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Omit<Utilisateur, 'id' | 'createdAt'>) =>
      utilisateurService.createUtilisateur(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['utilisateurs'] });
      toast.success('Utilisateur créé avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useUpdateUtilisateur = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<Utilisateur> }) =>
      utilisateurService.updateUtilisateur(id, payload),
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: ['utilisateurs', id] });
      const previousData = queryClient.getQueryData(['utilisateurs', id]);
      
      queryClient.setQueryData(['utilisateurs', id], (old: Utilisateur) => ({
        ...old,
        ...payload,
      }));

      return { previousData };
    },
    onError: (error: Error, _, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(['utilisateurs'], context.previousData);
      }
      toast.error(`Erreur: ${error.message}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['utilisateurs'] });
      toast.success('Utilisateur mis à jour avec succès');
    },
  });
};

export const useDeleteUtilisateur = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => utilisateurService.deleteUtilisateur(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['utilisateurs'] });
      toast.success('Utilisateur supprimé avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useActivateUtilisateur = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => utilisateurService.activateUtilisateur(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['utilisateurs'] });
      toast.success('Utilisateur activé avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useDeactivateUtilisateur = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => utilisateurService.deactivateUtilisateur(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['utilisateurs'] });
      toast.success('Utilisateur désactivé avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useResetPassword = () => {
  return useMutation({
    mutationFn: ({ id, newPassword }: { id: number; newPassword: string }) =>
      utilisateurService.resetPassword(id, newPassword),
    onSuccess: () => {
      toast.success('Mot de passe réinitialisé avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};
