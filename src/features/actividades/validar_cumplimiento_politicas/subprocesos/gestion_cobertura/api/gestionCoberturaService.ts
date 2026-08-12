
import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type {
  ControlesGestionCobertura,
  DatosGeneralesCobertura,
  GestionCoberturaActividadEstado,
} from '../models/gestionCobertura';

const baseUrl = '/api/GestionCoberturaCumplimiento';

export const gestionCoberturaService = {
  async getDatosGenerales(id_expediente: number): Promise<ApiResponse<DatosGeneralesCobertura>> {
    const response = await axiosClient.get<ApiResponse<DatosGeneralesCobertura>>(
      `${baseUrl}/${id_expediente}`,
    );
    return response.data;
  },

  async getControles(id_expediente: number): Promise<ApiResponse<ControlesGestionCobertura>> {
    const response = await axiosClient.get<ApiResponse<ControlesGestionCobertura>>(
      `${baseUrl}/${id_expediente}/controles`,
    );
    return response.data;
  },

  async getEstadoActividad(
    id_expediente: number,
  ): Promise<ApiResponse<GestionCoberturaActividadEstado>> {
    const response = await axiosClient.get<ApiResponse<GestionCoberturaActividadEstado>>(
      `${baseUrl}/estado-actividad/${id_expediente}`,
    );
    return response.data;
  },

  async guardar(payload: DatosGeneralesCobertura): Promise<ApiResponse<DatosGeneralesCobertura>> {
    const response = await axiosClient.post<ApiResponse<DatosGeneralesCobertura>>(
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


