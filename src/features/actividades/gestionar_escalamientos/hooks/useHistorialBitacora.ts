import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { HistorialBitacoraItem } from '../models/bitacoraHistorial';
import { bitacoraHistorialService } from '../api/bitacoraHistorialService';

export function useHistorialBitacora(id_expediente: number, actividades: string[]) {
  return useQuery<ApiResponse<HistorialBitacoraItem[]>>({
    queryKey: ['bitacora_historial', id_expediente, actividades],
    queryFn: () => bitacoraHistorialService.getHistorial(id_expediente, actividades),
    enabled: id_expediente > 0 && actividades.length > 0,
  });
}
