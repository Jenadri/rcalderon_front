
import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ReservarCobertura } from '../models/reservarCobertura';
import { reservarCoberturaService } from '../api/reservarCoberturaService';

export function useReservarCobertura(id_expediente: number) {
  return useQuery<ApiResponse<ReservarCobertura | null>>({
    queryKey: ['reservar_cobertura', id_expediente],
    queryFn: () => reservarCoberturaService.getByExpediente(id_expediente),
    enabled: id_expediente > 0,
  });
}


