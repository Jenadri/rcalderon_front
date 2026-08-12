import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';

const baseUrl = '/api/GestionActivosCumplimiento';

/**
 * Service del area de Activos para escalamientos originados en Cumplimiento
 * (BBV-104). Consume el controller propio y no el de BBV-57.
 */
export const gestionActivosService = {
  async avanzar(id_expediente: number): Promise<ApiResponse<unknown>> {
    const response = await axiosClient.post<ApiResponse<unknown>>(
      `${baseUrl}/${id_expediente}/avanzar`,
    );
    return response.data;
  },
};
