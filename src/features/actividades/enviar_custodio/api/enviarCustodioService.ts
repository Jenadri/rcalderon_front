import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { EnviarCustodio, EnviarCustodioAvanzarResponse } from '../models/enviar_custodio';

const baseUrl = '/api/enviar-custodio';

export const enviarCustodioService = {
  async getByExpediente(id_expediente: number): Promise<ApiResponse<EnviarCustodio | null>> {
    const { data } = await axiosClient.get<ApiResponse<EnviarCustodio | null>>(
      `${baseUrl}/GetByExpediente/${id_expediente}`,
    );

    return data;
  },

  async save(payload: EnviarCustodio): Promise<ApiResponse<EnviarCustodio>> {
    const { data } = await axiosClient.post<ApiResponse<EnviarCustodio>>(
      `${baseUrl}/Save`,
      payload,
    );

    return data;
  },

  async avanzar(id_expediente: number): Promise<ApiResponse<EnviarCustodioAvanzarResponse>> {
    const { data } = await axiosClient.post<ApiResponse<EnviarCustodioAvanzarResponse>>(
      `${baseUrl}/Avanzar/${id_expediente}`,
    );

    return data;
  },
};
