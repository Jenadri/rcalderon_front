import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { HistorialBitacoraItem } from '../models/bitacoraHistorial';

export const bitacoraHistorialService = {
  async getHistorial(
    id_expediente: number,
    actividades: string[],
  ): Promise<ApiResponse<HistorialBitacoraItem[]>> {
    const params = new URLSearchParams();
    actividades.forEach((actividad) => params.append('actividades', actividad));

    const response = await axiosClient.get<ApiResponse<HistorialBitacoraItem[]>>(
      `/api/gestionar-escalamientos/GetHistorial/${id_expediente}?${params.toString()}`,
    );
    return response.data;
  },
};
