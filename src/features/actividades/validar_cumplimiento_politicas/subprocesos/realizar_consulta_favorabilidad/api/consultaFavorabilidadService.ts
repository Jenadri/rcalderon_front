
import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type {
  ConsultaFavorabilidad,
  ConsultaFavorabilidadControles,
} from '../models/consultaFavorabilidad';

const baseUrl = '/api/ConsultaFavorabilidadCumplimiento';

export const consultaFavorabilidadService = {
  async getByExpediente(id_expediente: number): Promise<ApiResponse<ConsultaFavorabilidad>> {
    const response = await axiosClient.get<ApiResponse<ConsultaFavorabilidad>>(
      `${baseUrl}/${id_expediente}`,
    );
    return response.data;
  },

  async getControles(id_expediente: number): Promise<ApiResponse<ConsultaFavorabilidadControles>> {
    const response = await axiosClient.get<ApiResponse<ConsultaFavorabilidadControles>>(
      `${baseUrl}/${id_expediente}/controles`,
    );
    return response.data;
  },

  async guardar(payload: ConsultaFavorabilidad): Promise<ApiResponse<ConsultaFavorabilidad>> {
    const response = await axiosClient.post<ApiResponse<ConsultaFavorabilidad>>(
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
};


