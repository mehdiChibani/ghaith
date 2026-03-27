import { useQuery } from '@tanstack/react-query';
import { drService } from '@/services/dr.service';
import { useAuthToken } from './useAuthToken';


export const useDRDashboardStats = () => {
    const token = useAuthToken();
    return useQuery({
        queryKey: ['dr', 'dashboard'],
        queryFn: () => drService.getDashboardStats(),
        enabled: !!token,
    });
};