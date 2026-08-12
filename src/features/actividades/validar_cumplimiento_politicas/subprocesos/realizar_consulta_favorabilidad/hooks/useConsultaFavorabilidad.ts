
import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ConsultaFavorabilidad } from '../models/consultaFavorabilidad';
import { consultaFavorabilidadService } from '../api/consultaFavorabilidadService';

export function useConsultaFavorabilidad(id_expediente: number) {
  return useQuery<ApiResponse<ConsultaFavorabilidad>>({
    queryKey: ['consulta_favorabilidad', id_expediente],
    queryFn: () => consultaFavorabilidadService.getByExpediente(id_expediente),
    enabled: id_expediente > 0,
  });
}


