import { apiService } from './api.service';
import type { DRStats } from '@/types/backend.types';

export const drService = {
    getDashboardStats: async (): Promise<DRStats> => {
        return apiService.get<DRStats>('/dr/stats');
    }
}