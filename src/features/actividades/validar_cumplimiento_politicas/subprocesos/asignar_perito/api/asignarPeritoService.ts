
import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { AsignarPerito } from '../models/AsignarPerito';

const baseUrl = '/api/AsignarPeritoCumplimiento';

export const asignarPeritoService = {
  async getByExpediente(id_expediente: number): Promise<ApiResponse<AsignarPerito>> {
    const response = await axiosClient.get<ApiResponse<AsignarPerito>>(
      `${baseUrl}/GetByExpediente/${id_expediente}`,
    );
    return response.data;
  },

  async guardar(payload: AsignarPerito): Promise<ApiResponse<AsignarPerito>> {
    const response = await axiosClient.post<ApiResponse<AsignarPerito>>(`${baseUrl}/Save`, payload);
    return response.data;
  },

  async avanzar(id_expediente: number): Promise<ApiResponse<unknown>> {
    const response = await axiosClient.post<ApiResponse<unknown>>(
      `${baseUrl}/Avanzar/${id_expediente}`,
    );
    return response.data;
  },
};


