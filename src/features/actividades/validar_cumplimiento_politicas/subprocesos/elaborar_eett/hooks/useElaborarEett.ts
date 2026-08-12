
import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ElaboracionEett } from '../models/elaborar_eett';
import { elaborarEettService } from '../api/elaborarEettService';

export function useElaborarEett(id_expediente: number) {
  return useQuery<ApiResponse<ElaboracionEett>>({
    queryKey: ['elaborar_eett', id_expediente],
    queryFn: () => elaborarEettService.getByIdExpediente(id_expediente),
    enabled: id_expediente > 0,
  });
}


