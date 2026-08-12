
import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ReservarCobertura } from '../models/reservarCobertura';
import type { ControlesReservarCobertura } from '../models/catalogo';
import type { ReservarCoberturaBeneficiario } from '../models/beneficiario';

const baseUrl = '/api/ReservarCoberturaCumplimiento';

export const reservarCoberturaService = {
  async getByExpediente(id_expediente: number): Promise<ApiResponse<ReservarCobertura | null>> {
    const response = await axiosClient.get<ApiResponse<ReservarCobertura | null>>(
      `${baseUrl}/${id_expediente}`,
    );
    return response.data;
  },

  async getControles(): Promise<ApiResponse<ControlesReservarCobertura>> {
    const response = await axiosClient.get<ApiResponse<ControlesReservarCobertura>>(
      `${baseUrl}/controles`,
    );
    return response.data;
  },

  async guardar(payload: ReservarCobertura): Promise<ApiResponse<ReservarCobertura>> {
    const response = await axiosClient.post<ApiResponse<ReservarCobertura>>(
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

  async getBeneficiarios(
    id_expediente: number,
  ): Promise<ApiResponse<ReservarCoberturaBeneficiario[]>> {
    const response = await axiosClient.get<ApiResponse<ReservarCoberturaBeneficiario[]>>(
      `${baseUrl}/${id_expediente}/beneficiarios`,
    );
    return response.data;
  },

  async guardarBeneficiario(
    id_expediente: number,
    payload: ReservarCoberturaBeneficiario,
  ): Promise<ApiResponse<ReservarCoberturaBeneficiario>> {
    const response = await axiosClient.post<ApiResponse<ReservarCoberturaBeneficiario>>(
      `${baseUrl}/${id_expediente}/beneficiarios`,
      payload,
    );
    return response.data;
  },

  async eliminarBeneficiario(
    id_expediente: number,
    id_beneficiario: number,
  ): Promise<ApiResponse<unknown>> {
    const response = await axiosClient.delete<ApiResponse<unknown>>(
      `${baseUrl}/${id_expediente}/beneficiarios/${id_beneficiario}`,
    );
    return response.data;
  },
};


