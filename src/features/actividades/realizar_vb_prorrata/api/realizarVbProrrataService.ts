import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type {
  RealizarVbProrrata,
  RealizarVbProrrataControles,
} from '../models/realizar_vb_prorrata';

const baseUrl = '/api/realizar-vb-prorrata';

export const realizarVbProrrataService = {
  async getByExpediente(
    idExpediente: number,
  ): Promise<ApiResponse<RealizarVbProrrata>> {
    const response = await axiosClient.get<ApiResponse<RealizarVbProrrata>>(
      `${baseUrl}/GetByExpediente/${idExpediente}`,
    );
    return response.data;
  },

  async getControles(): Promise<ApiResponse<RealizarVbProrrataControles>> {
    const response = await axiosClient.get<ApiResponse<RealizarVbProrrataControles>>(
      `${baseUrl}/Controles`,
    );
    return response.data;
  },

  async guardar(payload: RealizarVbProrrata): Promise<ApiResponse<RealizarVbProrrata>> {
    const response = await axiosClient.post<ApiResponse<RealizarVbProrrata>>(
      `${baseUrl}/Save`,
      payload,
    );
    return response.data;
  },

  async avanzar(idExpediente: number): Promise<ApiResponse<unknown>> {
    const response = await axiosClient.post<ApiResponse<unknown>>(
      `${baseUrl}/Avanzar/${idExpediente}`,
    );
    return response.data;
  },
};

