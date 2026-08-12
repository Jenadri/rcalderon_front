
import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type {
  ConsultaFavorabilidadHistorialItem,
  ControlesGestionAvaluos,
  GestionAvaluos,
  GestionAvaluosActividadEstado,
} from '../models/gestionAvaluos';

const baseUrl = '/api/GestionAvaluosCumplimiento';

const consultaFavorabilidadBaseUrl = '/api/GestionAvaluosCumplimiento';

export const gestionAvaluosService = {
  async getByExpediente(id_expediente: number): Promise<ApiResponse<GestionAvaluos>> {
    const response = await axiosClient.get<ApiResponse<GestionAvaluos>>(
      `${baseUrl}/${id_expediente}`,
    );
    return response.data;
  },

  async getEstadoActividad(
    id_expediente: number,
  ): Promise<ApiResponse<GestionAvaluosActividadEstado>> {
    const response = await axiosClient.get<ApiResponse<GestionAvaluosActividadEstado>>(
      `${baseUrl}/estado-actividad/${id_expediente}`,
    );
    return response.data;
  },

  async getControles(id_expediente: number): Promise<ApiResponse<ControlesGestionAvaluos>> {
    const response = await axiosClient.get<ApiResponse<ControlesGestionAvaluos>>(
      `${baseUrl}/${id_expediente}/controles`,
    );
    return response.data;
  },

  async guardar(payload: GestionAvaluos): Promise<ApiResponse<GestionAvaluos>> {
    const response = await axiosClient.post<ApiResponse<GestionAvaluos>>(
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

  async getHistorial(
    id_expediente: number,
  ): Promise<ApiResponse<ConsultaFavorabilidadHistorialItem[]>> {
    const response = await axiosClient.get<ApiResponse<ConsultaFavorabilidadHistorialItem[]>>(
      `${consultaFavorabilidadBaseUrl}/${id_expediente}/historial`,
    );
    return response.data;
  },
};


