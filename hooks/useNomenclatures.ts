import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { nomenclatureService } from '@/services/nomenclature.service';
import type { 
  NomenclatureCategory, 
  CreateNomenclatureDTO, 
  UpdateNomenclatureDTO 
} from '@/types/parametrage.types';
import { toast } from '@/hooks/use-toast';

export function useNomenclaturesByCategory(category: NomenclatureCategory) {
  return useQuery({
    queryKey: ['nomenclatures', category],
    queryFn: () => nomenclatureService.getAllByCategory(category),
  });
}

export function useCreateNomenclature() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateNomenclatureDTO) => nomenclatureService.create(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['nomenclatures', variables.categorie] });
      toast({
        title: 'Succès',
        description: 'Nomenclature créée avec succès',
      });
    },
    onError: () => {
      toast({
        title: 'Erreur',
        description: 'Échec de la création',
        variant: 'destructive',
      });
    },
  });
}

export function useUpdateNomenclature(category: NomenclatureCategory) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateNomenclatureDTO }) =>
      nomenclatureService.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nomenclatures', category] });
      toast({
        title: 'Succès',
        description: 'Nomenclature mise à jour',
      });
    },
    onError: () => {
      toast({
        title: 'Erreur',
        description: 'Échec de la mise à jour',
        variant: 'destructive',
      });
    },
  });
}

export function useDeleteNomenclature(category: NomenclatureCategory) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => nomenclatureService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nomenclatures', category] });
      toast({
        title: 'Succès',
        description: 'Nomenclature supprimée',
      });
    },
    onError: () => {
      toast({
        title: 'Erreur',
        description: 'Échec de la suppression',
        variant: 'destructive',
      });
    },
  });
}

export function useToggleNomenclatureStatus(category: NomenclatureCategory) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => nomenclatureService.toggleStatus(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nomenclatures', category] });
    },
  });
}
