import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type {
  GestionActivosDatosGenerales,
  GestionActivosDatosGeneralesActividadEstado,
} from '../models/gestionActivosDatosGenerales';

const baseUrl = '/api/gestion-activos';

export const gestionActivosService = {
  async getDatosGenerales(
    id_expediente: number,
  ): Promise<ApiResponse<GestionActivosDatosGenerales>> {
    const response = await axiosClient.get<
      ApiResponse<GestionActivosDatosGenerales>
    >(`${baseUrl}/${id_expediente}/datos-generales`);
    return response.data;
  },

  async getEstadoActividadDatosGenerales(
    id_expediente: number,
  ): Promise<ApiResponse<GestionActivosDatosGeneralesActividadEstado>> {
    const response = await axiosClient.get<
      ApiResponse<GestionActivosDatosGeneralesActividadEstado>
    >(`${baseUrl}/estado-actividad-datos-generales/${id_expediente}`);
    return response.data;
  },

  async guardarDatosGenerales(
    payload: GestionActivosDatosGenerales,
  ): Promise<ApiResponse<GestionActivosDatosGenerales>> {
    const response = await axiosClient.post<
      ApiResponse<GestionActivosDatosGenerales>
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
