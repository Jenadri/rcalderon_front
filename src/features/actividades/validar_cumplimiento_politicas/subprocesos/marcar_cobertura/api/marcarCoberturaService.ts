
import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { MarcarCobertura } from '../models/marcarCobertura';
import type { ControlesMarcarCobertura } from '../models/catalogo';

const baseUrl = '/api/MarcarCoberturaCumplimiento';

export const marcarCoberturaService = {
  async getByExpediente(id_expediente: number): Promise<ApiResponse<MarcarCobertura | null>> {
    const response = await axiosClient.get<ApiResponse<MarcarCobertura | null>>(
      `${baseUrl}/${id_expediente}`,
    );
    return response.data;
  },

  async getControles(id_expediente: number): Promise<ApiResponse<ControlesMarcarCobertura>> {
    const response = await axiosClient.get<ApiResponse<ControlesMarcarCobertura>>(
      `${baseUrl}/${id_expediente}/controles`,
    );
    return response.data;
  },

  async guardar(payload: MarcarCobertura): Promise<ApiResponse<MarcarCobertura>> {
    const response = await axiosClient.post<ApiResponse<MarcarCobertura>>(
      `${baseUrl}/guardar`,
      payload,
    );
    return response.data;
  },

  async avanzar(id_expediente: number): Promise<ApiResponse<unknown>> {
    const response = await axiosClient.post<ApiResponse<unknown>>(
      `${baseUrl}/${id_expediente}/avanzar`,
    );
    return response.data;
  },

  async habilitarActividad(id_expediente: number): Promise<ApiResponse<MarcarCobertura>> {
    const response = await axiosClient.post<ApiResponse<MarcarCobertura>>(
      `${baseUrl}/${id_expediente}/habilitar-actividad`,
    );
    return response.data;
  },
};


