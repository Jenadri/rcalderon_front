
import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ConsultaFavorabilidadHistorialItem } from '../models/gestionAvaluos';
import { gestionAvaluosService } from '../api/gestionAvaluosService';

export function useConsultaFavorabilidadHistorial(id_expediente: number) {
  return useQuery<ApiResponse<ConsultaFavorabilidadHistorialItem[]>>({
    queryKey: ['consulta_favorabilidad_historial', id_expediente],
    queryFn: () => gestionAvaluosService.getHistorial(id_expediente),
    enabled: id_expediente > 0,
  });
}

