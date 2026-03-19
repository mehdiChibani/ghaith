import { useQuery } from '@tanstack/react-query';
import { centreService } from '@/services';
import { useAuth } from '@/contexts/AuthContext';

export const useCentreStats = () => {
  const { token, isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ['centre-stats', token],
    queryFn: () => centreService.getCentreStats(),
    enabled: isAuthenticated && !!token,
    staleTime: 0,
  });
};
