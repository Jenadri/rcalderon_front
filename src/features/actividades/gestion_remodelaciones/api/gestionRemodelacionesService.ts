import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type {
  GestionRemodelacionesDatosGenerales,
  GestionRemodelacionesDatosGeneralesActividadEstado,
} from '../models/gestionRemodelacionesDatosGenerales';

const baseUrl = '/api/gestion-remodelaciones';

export const gestionRemodelacionesService = {
  async getDatosGenerales(
    id_expediente: number,
  ): Promise<ApiResponse<GestionRemodelacionesDatosGenerales>> {
    const response = await axiosClient.get<
      ApiResponse<GestionRemodelacionesDatosGenerales>
    >(`${baseUrl}/${id_expediente}/datos-generales`);
    return response.data;
  },

  async getEstadoActividadDatosGenerales(
    id_expediente: number,
  ): Promise<ApiResponse<GestionRemodelacionesDatosGeneralesActividadEstado>> {
    const response = await axiosClient.get<
      ApiResponse<GestionRemodelacionesDatosGeneralesActividadEstado>
    >(`${baseUrl}/estado-actividad-datos-generales/${id_expediente}`);
    return response.data;
  },

  async guardarDatosGenerales(
    payload: GestionRemodelacionesDatosGenerales,
  ): Promise<ApiResponse<GestionRemodelacionesDatosGenerales>> {
    const response = await axiosClient.post<
      ApiResponse<GestionRemodelacionesDatosGenerales>
    >(`${baseUrl}/datos-generales/guardar`, payload);
    return response.data;
  },

  async avanzarDatosGenerales(
    id_expediente: number,
  ): Promise<ApiResponse<unknown>> {
    const response = await axiosClient.post<ApiResponse<unknown>>(
      `${baseUrl}/${id_expediente}/datos-generales/avanzar`,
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
