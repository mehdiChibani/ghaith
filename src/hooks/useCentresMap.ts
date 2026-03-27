import { useQuery } from '@tanstack/react-query';
import { centreService } from '@/services/centre.service';
import { useAuthToken } from './useAuthToken';

export const useCentresMap = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['centres', 'map'],
    queryFn: () => centreService.getCentres(),
    enabled: !!token,
  });
};
