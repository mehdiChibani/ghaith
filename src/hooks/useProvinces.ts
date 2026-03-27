import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { provinceService } from '@/services/province.service';
import { toast } from '@/hooks/use-toast';
import type { Province } from '@/types/backend.types';
import type { CreateProvincePayload } from '@/services/province.service';
import { useAuthToken } from './useAuthToken';

export const useProvinces = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['provinces'],
    queryFn: () => provinceService.getAllProvinces(),
    enabled: !!token,
  });
};

export const useProvince = (id: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['provinces', id],
    queryFn: () => provinceService.getProvinceById(id),
    enabled: !!token && !!id,
  });
};

export const useProvinceByCode = (code: string) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['provinces', 'code', code],
    queryFn: () => provinceService.getProvinceByCode(code),
    enabled: !!token && !!code,
  });
};

export const useProvinceDashboardStats = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['provinces', 'dashboard'],
    queryFn: () => provinceService.getDashboardStats(),
    enabled: !!token,
  });
};

export const useProvinceStatsById = (id: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['centres', id, 'stats'],
    queryFn: () => provinceService.getProvinceStatsById(id),
    enabled: !!token && !!id,
  });
};

export const useProvinceStatsList = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['provinces', 'dashboard'],
    queryFn: () => provinceService.getDashboardStats(),
    enabled: !!token,
  });
};

export const useCreateProvince = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateProvincePayload) =>
      provinceService.createProvince(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['provinces'] });
      toast.success('Province créée avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};

export const useUpdateProvince = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<Province> }) =>
      provinceService.updateProvince(id, payload),
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: ['provinces', id] });
      const previousData = queryClient.getQueryData(['provinces', id]);
      
      queryClient.setQueryData(['provinces', id], (old: Province) => ({
        ...old,
        ...payload,
      }));

      return { previousData };
    },
    onError: (error: Error, _, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(['provinces'], context.previousData);
      }
      toast.error(`Erreur: ${error.message}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['provinces'] });
      toast.success('Province mise à jour avec succès');
    },
  });
};

export const useDeleteProvince = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => provinceService.deleteProvince(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['provinces'] });
      toast.success('Province supprimée avec succès');
    },
    onError: (error: Error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });
};
