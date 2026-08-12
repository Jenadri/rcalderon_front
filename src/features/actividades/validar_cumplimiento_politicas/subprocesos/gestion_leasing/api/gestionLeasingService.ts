
import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { DatosGeneralesLeasing, GestionLeasingActividadEstado } from '../models/gestionLeasing';
import type { ControlesGestionLeasing, ProveedorLeasing } from '../models/proveedorLeasing';

const baseUrl = '/api/GestionLeasingCumplimiento';

export const gestionLeasingService = {
  async getByExpediente(id_expediente: number): Promise<ApiResponse<DatosGeneralesLeasing>> {
    const response = await axiosClient.get<ApiResponse<DatosGeneralesLeasing>>(
      `${baseUrl}/${id_expediente}`,
    );
    return response.data;
  },

  async getEstadoActividad(
    id_expediente: number,
  ): Promise<ApiResponse<GestionLeasingActividadEstado>> {
    const response = await axiosClient.get<ApiResponse<GestionLeasingActividadEstado>>(
      `${baseUrl}/estado-actividad/${id_expediente}`,
    );
    return response.data;
  },

  async guardar(payload: DatosGeneralesLeasing): Promise<ApiResponse<DatosGeneralesLeasing>> {
    const response = await axiosClient.post<ApiResponse<DatosGeneralesLeasing>>(
      `${baseUrl}/guardar`,
      payload,
    );
    return response.data;
  },

  async avanzar(id_expediente: number): Promise<ApiResponse<unknown>> {
    const response = await axiosClient.post<ApiResponse<unknown>>(
      `${baseUrl}/avanzar/${id_expediente}`,
    );
    return response.data;
  },

  async getControles(id_expediente: number): Promise<ApiResponse<ControlesGestionLeasing>> {
    const response = await axiosClient.get<ApiResponse<ControlesGestionLeasing>>(
      `${baseUrl}/${id_expediente}/controles`,
    );
    return response.data;
  },

  async getProveedores(id_expediente: number): Promise<ApiResponse<ProveedorLeasing[]>> {
    const response = await axiosClient.get<ApiResponse<ProveedorLeasing[]>>(
      `${baseUrl}/Proveedores/GetProveedores/${id_expediente}`,
    );
    return response.data;
  },

  async saveProveedor(
    id_expediente: number,
    payload: ProveedorLeasing,
  ): Promise<ApiResponse<ProveedorLeasing>> {
    const response = await axiosClient.post<ApiResponse<ProveedorLeasing>>(
      `${baseUrl}/Proveedores/GuardarProveedor/${id_expediente}`,
      payload,
    );
    return response.data;
  },

  /**
   * Baja lógica: el backend marca is_active/row_status en false. La fila se conserva
   * en BD por auditoría, nunca se borra físicamente.
   */
  async inactivarProveedor(
    id_expediente: number,
    id: number,
  ): Promise<ApiResponse<unknown>> {
    const response = await axiosClient.post<ApiResponse<unknown>>(
      `${baseUrl}/Proveedores/InactivarProveedor/${id_expediente}/${id}`,
    );
    return response.data;
  },
};


