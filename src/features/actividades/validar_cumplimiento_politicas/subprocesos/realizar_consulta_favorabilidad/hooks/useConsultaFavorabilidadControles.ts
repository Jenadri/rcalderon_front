
import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ConsultaFavorabilidadControles } from '../models/consultaFavorabilidad';
import { consultaFavorabilidadService } from '../api/consultaFavorabilidadService';

export function useConsultaFavorabilidadControles(id_expediente: number) {
  return useQuery<ApiResponse<ConsultaFavorabilidadControles>>({
    queryKey: ['consulta_favorabilidad_controles', id_expediente],
    queryFn: () => consultaFavorabilidadService.getControles(id_expediente),
    enabled: id_expediente > 0,
  });
}


