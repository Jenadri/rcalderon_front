
import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { GestionEett, GestionEettActividadEstado, HistorialGestionEettItem } from '../models/gestionEett';

const baseUrl = '/api/GestionEettCumplimiento';

export const gestionEettService = {
  async getByExpediente(id_expediente: number): Promise<ApiResponse<GestionEett>> {
    const response = await axiosClient.get<ApiResponse<GestionEett>>(
      `${baseUrl}/${id_expediente}/datos-generales`,
    );
    return response.data;
  },

  async getEstadoActividad(
    id_expediente: number,
  ): Promise<ApiResponse<GestionEettActividadEstado>> {
    const response = await axiosClient.get<ApiResponse<GestionEettActividadEstado>>(
      `${baseUrl}/estado-actividad/${id_expediente}`,
    );
    return response.data;
  },

  async guardar(payload: GestionEett): Promise<ApiResponse<GestionEett>> {
    const response = await axiosClient.post<ApiResponse<GestionEett>>(
      `${baseUrl}/guardar`,
      payload,
    );
    return response.data;
  },

  async getHistorial(id_expediente: number): Promise<ApiResponse<HistorialGestionEettItem[]>> {
    const response = await axiosClient.get<ApiResponse<HistorialGestionEettItem[]>>(
      `${baseUrl}/${id_expediente}/historial`,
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


