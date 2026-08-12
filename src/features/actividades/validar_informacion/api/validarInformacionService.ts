import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type {
  TitularBBVA,
  ValidarInformacionBBVA,
} from '../models/validar_informacion';
import type { ControlesValidarInformacion } from '../models/catalogo';
import type { AvanzarValidarInformacionResponse } from
  '../models/avanzar_validar_informacion';

const baseUrl = '/api/validar-informacion';

export const validarInformacionService = {
  async getByExpediente(
    id_expediente: number,
  ): Promise<ApiResponse<ValidarInformacionBBVA | null>> {
    const response = await axiosClient.get<
      ApiResponse<ValidarInformacionBBVA | null>
    >(`${baseUrl}/GetByExpediente/${id_expediente}`);

    return response.data;
  },

  async guardar(
    payload: ValidarInformacionBBVA,
  ): Promise<ApiResponse<ValidarInformacionBBVA>> {
    const response = await axiosClient.post<
      ApiResponse<ValidarInformacionBBVA>
    >(`${baseUrl}/Save`, payload);

    return response.data;
  },

  async avanzar(
    id_expediente: number,
  ): Promise<ApiResponse<AvanzarValidarInformacionResponse>> {
    const response = await axiosClient.post<
      ApiResponse<AvanzarValidarInformacionResponse>
    >(`${baseUrl}/Avanzar/${id_expediente}`);

    return response.data;
  },

  async getTitulares(
    id_expediente: number,
  ): Promise<ApiResponse<TitularBBVA[]>> {
    const response = await axiosClient.get<
      ApiResponse<TitularBBVA[]>
    >(`${baseUrl}/GetTitulares/${id_expediente}`);

    return response.data;
  },

  async agregarTitular(
    payload: TitularBBVA,
  ): Promise<ApiResponse<TitularBBVA>> {
    const response = await axiosClient.post<
      ApiResponse<TitularBBVA>
    >(
      `${baseUrl}/AgregarTitular/${payload.id_expediente}`,
      payload,
    );

    return response.data;
  },

  async getControles(
    _id_expediente: number,
  ): Promise<ApiResponse<ControlesValidarInformacion>> {
    const response = await axiosClient.get<
      ApiResponse<ControlesValidarInformacion>
    >(`${baseUrl}/GetControles`);

    return response.data;
  },
};
