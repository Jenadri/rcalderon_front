
import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { RealizarCausacionData } from '../models/realizar_causacion';
import type { RealizarCausacionCatalogos } from '../models/catalogos';
import type {
  AvanzarRealizarCausacionResponse,
  RealizarCausacionApiDetail,
} from '../models/realizar_causacion.response';

const baseUrl = '/api/RealizarCausacionCumplimiento';

export const realizarCausacionService = {
  async getByExpediente(
    id_expediente: number,
  ): Promise<ApiResponse<RealizarCausacionApiDetail | null>> {
    const response = await axiosClient.get<
      ApiResponse<RealizarCausacionApiDetail | null>
    >(`${baseUrl}/${id_expediente}`);

    return response.data;
  },

  async getControles(
    id_expediente: number,
  ): Promise<ApiResponse<RealizarCausacionCatalogos>> {
    const response = await axiosClient.get<
      ApiResponse<RealizarCausacionCatalogos>
    >(`${baseUrl}/${id_expediente}/controles`);

    return response.data;
  },

  async save(
    payload: RealizarCausacionData,
  ): Promise<ApiResponse<RealizarCausacionData>> {
    const response = await axiosClient.post<
      ApiResponse<RealizarCausacionData>
    >(`${baseUrl}/save`, payload);

    return response.data;
  },

  async avanzar(
    id_expediente: number,
  ): Promise<ApiResponse<AvanzarRealizarCausacionResponse>> {
    const response = await axiosClient.post<
      ApiResponse<AvanzarRealizarCausacionResponse>
    >(`${baseUrl}/${id_expediente}/avanzar`);

    return response.data;
  },
};


