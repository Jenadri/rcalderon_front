
import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ControlesRealizarVbRemodelaciones } from '../models/catalogo';
import type { RealizarVbRemodelaciones } from '../models/realizar_vb_remodelaciones';

const baseUrl = '/api/RealizarVbRemodelacionesCumplimiento';

export const realizarVbRemodelacionesService = {
  async getByExpediente(
    idExpediente: number,
  ): Promise<ApiResponse<RealizarVbRemodelaciones | null>> {
    const response = await axiosClient.get<ApiResponse<RealizarVbRemodelaciones | null>>(
      `${baseUrl}/GetByExpediente/${idExpediente}`,
    );
    return response.data;
  },

  async getControles(): Promise<ApiResponse<ControlesRealizarVbRemodelaciones>> {
    const response = await axiosClient.get<ApiResponse<ControlesRealizarVbRemodelaciones>>(
      `${baseUrl}/Controles`,
    );
    return response.data;
  },

  async guardar(
    payload: RealizarVbRemodelaciones,
  ): Promise<ApiResponse<RealizarVbRemodelaciones>> {
    const response = await axiosClient.post<ApiResponse<RealizarVbRemodelaciones>>(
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

