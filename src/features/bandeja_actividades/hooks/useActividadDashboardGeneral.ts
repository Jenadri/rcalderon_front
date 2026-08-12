import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ActividadDTO } from '../models/ActividadDTO';
import { actividadDashboardService } from '../api/actividadDashboardService';

export function useActividadDashboardGeneral() {
  return useQuery<ApiResponse<ActividadDTO[]>>({
    queryKey: ['actividad_dashboard_general'],
    queryFn: () => actividadDashboardService.getGeneralActivities(),
  });
}
