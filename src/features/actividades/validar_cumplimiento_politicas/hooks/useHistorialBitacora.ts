import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { HistorialBitacoraItem } from '../models/bitacoraHistorial';
import { bitacoraHistorialService } from '../api/bitacoraHistorialService';

/**
 * Consulta el historial de bitacora de las actividades indicadas para un
 * expediente, usando el service propio de BBV-104.
 *
 * @param id_expediente Identificador del expediente.
 * @param actividades Identificadores de actividad de workflow a consultar.
 */
export function useHistorialBitacora(id_expediente: number, actividades: string[]) {
  return useQuery<ApiResponse<HistorialBitacoraItem[]>>({
    queryKey: ['bitacora_historial_cumplimiento', id_expediente, actividades],
    queryFn: () => bitacoraHistorialService.getHistorial(id_expediente, actividades),
    enabled: id_expediente > 0 && actividades.length > 0,
  });
}
