
import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type {
  ProgramarVisitaAssignActivity,
  ProgramarVisitaForm,
  ProgramarVisitaNotificacionResponse,
} from '../models/ProgramarVisita';

const base_url = '/api/ProgramarVisitaCumplimiento';

export const programarVisitaService = {
  async getByExpediente(
    id_expediente: number,
  ): Promise<ApiResponse<ProgramarVisitaForm>> {
    const response = await axiosClient.get<ApiResponse<ProgramarVisitaForm>>(
      `${base_url}/GetByExpediente/${id_expediente}`,
    );

    return response.data;
  },

  async save(
    formulario: ProgramarVisitaForm,
  ): Promise<ApiResponse<ProgramarVisitaForm>> {
    const response = await axiosClient.post<ApiResponse<ProgramarVisitaForm>>(
      `${base_url}/Save`,
      formulario,
    );

    return response.data;
  },

  async avanzar(
    id_expediente: number,
  ): Promise<ApiResponse<ProgramarVisitaAssignActivity[]>> {
    const response = await axiosClient.post<ApiResponse<ProgramarVisitaAssignActivity[]>>(
      `${base_url}/Avanzar/${id_expediente}`,
    );

    return response.data;
  },

  async enviarNotificacion(
    id_expediente: number,
  ): Promise<ApiResponse<ProgramarVisitaNotificacionResponse>> {
    const response = await axiosClient.post<ApiResponse<ProgramarVisitaNotificacionResponse>>(
      `${base_url}/EnviarNotificacion/${id_expediente}`,
    );

    return response.data;
  },
};


