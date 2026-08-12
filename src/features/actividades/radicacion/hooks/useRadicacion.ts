import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { Radicacion } from '../models/radicacion';
import { radicacionService } from '../api/radicacionService';

export function useRadicacion(id_expediente: number) {
  return useQuery<ApiResponse<Radicacion | null>>({
    queryKey: ['radicacion', id_expediente],
    queryFn: () => radicacionService.getFullByExpediente(id_expediente),
    enabled: !!id_expediente && id_expediente > 0,
  });
}
