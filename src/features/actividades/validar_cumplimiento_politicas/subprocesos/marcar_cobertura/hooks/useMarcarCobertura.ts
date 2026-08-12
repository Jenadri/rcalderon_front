
import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { MarcarCobertura } from '../models/marcarCobertura';
import { marcarCoberturaService } from '../api/marcarCoberturaService';

export function useMarcarCobertura(id_expediente: number) {
  return useQuery<ApiResponse<MarcarCobertura | null>>({
    queryKey: ['marcar_cobertura', id_expediente],
    queryFn: () => marcarCoberturaService.getByExpediente(id_expediente),
    enabled: id_expediente > 0,
  });
}


