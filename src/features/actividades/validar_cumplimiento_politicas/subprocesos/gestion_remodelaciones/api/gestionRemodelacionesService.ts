import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';

const baseUrl = '/api/GestionRemodelacionesCumplimiento';

/**
 * Service del area de Remodelaciones para escalamientos originados en
 * Cumplimiento (BBV-104). Consume el controller propio y no el de BBV-57.
 */
export const gestionRemodelacionesService = {
  async avanzar(id_expediente: number): Promise<ApiResponse<unknown>> {
    const response = await axiosClient.post<ApiResponse<unknown>>(
      `${baseUrl}/${id_expediente}/avanzar`,
    );
    return response.data;
  },
};
