import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { HistorialBitacoraItem } from '../models/bitacoraHistorial';

/**
 * Service propio de BBV-104 para consultar el historial de bitacora de las
 * actividades de subprocesos iniciadas desde Cumplimiento. Consume el endpoint
 * de `ValidarCumplimientoPoliticas` y no el endpoint propietario de BBV-57.
 */
export const bitacoraHistorialService = {
  async getHistorial(
    id_expediente: number,
    actividades: string[],
  ): Promise<ApiResponse<HistorialBitacoraItem[]>> {
    const params = new URLSearchParams();
    actividades.forEach((actividad) => params.append('actividades', actividad));

    const response = await axiosClient.get<ApiResponse<HistorialBitacoraItem[]>>(
      `/api/ValidarCumplimientoPoliticas/GetHistorial/${id_expediente}?${params.toString()}`,
    );
    return response.data;
  },
};
