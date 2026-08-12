import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type {
  GestionarCreditoCxiControles,
  GestionarCreditoCxiDetalle,
  GestionarCreditoCxiFormulario,
} from '../models/gestionar_credito_cxi';

const base_url = '/api/gestionar-credito-cxi';

export const gestionarCreditoCxiService = {
  async getByExpediente(
    id_expediente: number,
  ): Promise<ApiResponse<GestionarCreditoCxiDetalle>> {
    const response = await axiosClient.get<ApiResponse<GestionarCreditoCxiDetalle>>(
      `${base_url}/GetByExpediente/${id_expediente}`,
    );
    return response.data;
  },

  async getControles(): Promise<ApiResponse<GestionarCreditoCxiControles>> {
    const response = await axiosClient.get<ApiResponse<GestionarCreditoCxiControles>>(
      `${base_url}/Controles`,
    );
    return response.data;
  },

  async guardar(
    formulario: GestionarCreditoCxiFormulario,
  ): Promise<ApiResponse<GestionarCreditoCxiFormulario>> {
    const response = await axiosClient.post<
      ApiResponse<GestionarCreditoCxiFormulario>
    >(`${base_url}/Save`, formulario);
    return response.data;
  },

  async avanzar(id_expediente: number): Promise<ApiResponse<unknown>> {
    const response = await axiosClient.post<ApiResponse<unknown>>(
      `${base_url}/Avanzar/${id_expediente}`,
    );
    return response.data;
  },
};
