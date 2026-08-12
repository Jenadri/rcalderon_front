import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ReportFiltroDTO } from '../models/reporte';
import { getReportFiltros } from '../api/reportesService';

export function useReportFiltros(id_reporte: number | null) {
  return useQuery<ApiResponse<ReportFiltroDTO[]>>({
    queryKey: ['report-filtros', id_reporte],
    queryFn: () => getReportFiltros(id_reporte as number),
    enabled: id_reporte != null,
  });
}
