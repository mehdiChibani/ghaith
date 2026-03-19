import { useQuery } from '@tanstack/react-query';
import { agenceService } from '@/services/agence.service';
import { useAuthToken } from './useAuthToken';

export const useAgencesMap = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['agences', 'map'],
    queryFn: () => agenceService.getAgences(),
    enabled: !!token,
  });
};
