import { useQuery } from '@tanstack/react-query';
import { kpiService } from '../services/kpi.service';
import { useAuthToken } from './useAuthToken';

import type { EntityType } from '../services/kpi.service';

export const useKPIs = (entityType: EntityType, entityId: number | undefined) => {
  const token = useAuthToken();
  
  return useQuery({
    queryKey: ['kpis', entityType, entityId],
    queryFn: () => kpiService.getKPIs(entityType, entityId!),
    enabled: !!token && !!entityId,
  });
};

export const useKPIsPeriodeN1 = (entityType: EntityType, entityId: number | undefined) => {
  const token = useAuthToken();

  return useQuery({
    queryKey: ['kpis', entityType, entityId, 'periode-1'],
    queryFn: () => kpiService.getKPIsPeriodeN1(entityType, entityId!),
    enabled: !!token && !!entityId,
  });
};

export const useKPIEvolution = (entityType: EntityType, entityId: number | undefined) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['kpis', entityType, entityId, 'evolution'],
    queryFn: () => kpiService.getKPIEvolution(entityType, entityId!),
    enabled: !!token && !!entityId,
  });
};