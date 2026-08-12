
import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { DatosGeneralesLeasing } from '../models/gestionLeasing';
import { gestionLeasingService } from '../api/gestionLeasingService';

export function useDatosGeneralesGestionLeasing(id_expediente: number) {
  return useQuery<ApiResponse<DatosGeneralesLeasing>>({
    queryKey: ['gestion_leasing', id_expediente],
    queryFn: () => gestionLeasingService.getByExpediente(id_expediente),
    enabled: id_expediente > 0,
  });
}


