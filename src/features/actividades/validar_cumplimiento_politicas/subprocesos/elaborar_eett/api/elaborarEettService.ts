
import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ControlBaseDTO } from '@/shared/models/ControlBaseDTO';
import type { ElaboracionEett, ElaborarEettControles } from '../models/elaborar_eett';

const baseUrl = '/api/ElaborarEettCumplimiento';

export const elaborarEettService = {
  async getByIdExpediente(
    id_expediente: number,
  ): Promise<ApiResponse<ElaboracionEett>> {
    const response = await axiosClient.get<ApiResponse<ElaboracionEett>>(
      `${baseUrl}/GetByExpediente/${id_expediente}`,
    );
    return response.data;
  },

  async guardar(payload: ElaboracionEett): Promise<ApiResponse<ElaboracionEett>> {
    const response = await axiosClient.post<ApiResponse<ElaboracionEett>>(
      `${baseUrl}/Save`,
      payload,
    );
    return response.data;
  },

  async avanzar(id_expediente: number): Promise<ApiResponse<unknown>> {
    const response = await axiosClient.post<ApiResponse<unknown>>(
      `${baseUrl}/Avanzar/${id_expediente}`,
    );
    return response.data;
  },

  async getControles(): Promise<ApiResponse<ElaborarEettControles>> {
    const response = await axiosClient.get<ApiResponse<ElaborarEettControles>>(
      `${baseUrl}/Controles`,
    );
    return response.data;
  },

  async getControlesByCodigoPadre(
    type: string,
    codigoPadre?: string | null,
  ): Promise<ApiResponse<ControlBaseDTO[]>> {
    const response = await axiosClient.get<ApiResponse<ControlBaseDTO[]>>(
      `${baseUrl}/GetControlesCodigoPadre`,
      { params: { type, codigoPadre: codigoPadre ?? undefined } },
    );
    return response.data;
  },
};


