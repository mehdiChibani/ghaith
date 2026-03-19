import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { secteurService } from '@/services/secteur.service';
import type { Secteur } from '@/types/backend.types';
import { useAuthToken } from './useAuthToken';

export const useSecteurs = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['secteurs'],
    queryFn: () => secteurService.getAllSecteurs(),
    enabled: !!token,
  });
};

export const useSecteur = (id: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['secteurs', id],
    queryFn: () => secteurService.getSecteurById(id),
    enabled: !!token && !!id,
  });
};

export const useCreateSecteur = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Omit<Secteur, 'id'>) => secteurService.createSecteur(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['secteurs'] });
    },
  });
};

export const useUpdateSecteur = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<Secteur> }) =>
      secteurService.updateSecteur(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['secteurs'] });
    },
  });
};

export const useDeleteSecteur = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => secteurService.deleteSecteur(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['secteurs'] });
    },
  });
};
