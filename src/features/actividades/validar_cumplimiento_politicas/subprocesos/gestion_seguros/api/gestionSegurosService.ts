
import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type {
  ControlesGestionSeguros,
  DatosGeneralesSeguros,
  GestionSegurosActividadEstado,
} from '../models/gestionSeguros';

const baseUrl = '/api/GestionSegurosCumplimiento';

export const gestionSegurosService = {
  async getDatosGenerales(id_expediente: number): Promise<ApiResponse<DatosGeneralesSeguros>> {
    const response = await axiosClient.get<ApiResponse<DatosGeneralesSeguros>>(
      `${baseUrl}/${id_expediente}`,
    );
    return response.data;
  },

  async getControles(id_expediente: number): Promise<ApiResponse<ControlesGestionSeguros>> {
    const response = await axiosClient.get<ApiResponse<ControlesGestionSeguros>>(
      `${baseUrl}/${id_expediente}/controles`,
    );
    return response.data;
  },

  async getEstadoActividad(
    id_expediente: number,
  ): Promise<ApiResponse<GestionSegurosActividadEstado>> {
    const response = await axiosClient.get<ApiResponse<GestionSegurosActividadEstado>>(
      `${baseUrl}/estado-actividad/${id_expediente}`,
    );
    return response.data;
  },

  async guardar(payload: DatosGeneralesSeguros): Promise<ApiResponse<DatosGeneralesSeguros>> {
    const response = await axiosClient.post<ApiResponse<DatosGeneralesSeguros>>(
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

