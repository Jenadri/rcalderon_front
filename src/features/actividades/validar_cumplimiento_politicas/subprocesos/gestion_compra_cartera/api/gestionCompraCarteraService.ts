
import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { DatosGeneralesCompraCartera, GestionCompraCarteraActividadEstado } from '../models/gestionCompraCartera';

const baseUrl = '/api/GestionCompraCarteraCumplimiento';

export const gestionCompraCarteraService = {
  async getDatosGenerales(id_expediente: number): Promise<ApiResponse<DatosGeneralesCompraCartera>> {
    const response = await axiosClient.get<ApiResponse<DatosGeneralesCompraCartera>>(
      `${baseUrl}/${id_expediente}`,
    );
    return response.data;
  },

  async getEstadoActividad(
    id_expediente: number,
  ): Promise<ApiResponse<GestionCompraCarteraActividadEstado>> {
    const response = await axiosClient.get<ApiResponse<GestionCompraCarteraActividadEstado>>(
      `${baseUrl}/estado-actividad/${id_expediente}`,
    );
    return response.data;
  },

  async guardar(
    payload: DatosGeneralesCompraCartera,
  ): Promise<ApiResponse<DatosGeneralesCompraCartera>> {
    const response = await axiosClient.post<ApiResponse<DatosGeneralesCompraCartera>>(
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


