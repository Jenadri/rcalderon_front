import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { EncabezadoDTO } from '../models/encabezado';

export const encabezadoService = {
  /**
   * Obtiene el encabezado de un expediente para la actividad indicada.
   *
   * @param idExpediente Identificador del expediente consultado.
   * @param activityID Identificador canónico de la actividad vigente.
   * @returns Respuesta del API con la información disponible del encabezado.
   */
  async getInfoEncabezado(
    idExpediente: number,
    activityID: string,
  ): Promise<ApiResponse<EncabezadoDTO | null>> {
    const response = await axiosClient.get<ApiResponse<EncabezadoDTO | null>>(
      `/api/Encabezado/infoEncabezado/${idExpediente}`,
      {
        params: { activityID },
      },
    );

    return response.data;
  },
};
