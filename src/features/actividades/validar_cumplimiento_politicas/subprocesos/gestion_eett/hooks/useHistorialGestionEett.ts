
import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { HistorialGestionEettItem } from '../models/gestionEett';
import { gestionEettService } from '../api/gestionEettService';

export function useHistorialGestionEett(id_expediente: number) {
  return useQuery<ApiResponse<HistorialGestionEettItem[]>>({
    queryKey: ['gestion_eett_historial', id_expediente],
    queryFn: () => gestionEettService.getHistorial(id_expediente),
    enabled: id_expediente > 0,
  });
}


