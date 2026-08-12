import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type {
  FirmarEscrituraCliente,
  FirmarEscrituraClienteContacto,
} from '../models/firmar_escritura_cliente';
import type { ControlesFirmarEscrituraCliente } from '../models/catalogo';

const baseUrl = '/api/firmar-escritura-cliente';

export const firmarEscrituraClienteService = {
  async getByExpediente(id_expediente: number): Promise<ApiResponse<FirmarEscrituraCliente | null>> {
    const response = await axiosClient.get<ApiResponse<FirmarEscrituraCliente | null>>(`${baseUrl}/GetByExpediente/${id_expediente}`);
    return response.data;
  },

  async getControles(id_expediente: number): Promise<ApiResponse<ControlesFirmarEscrituraCliente>> {
    const response = await axiosClient.get<ApiResponse<ControlesFirmarEscrituraCliente>>(
      `${baseUrl}/Controles/${id_expediente}`,
    );
    return response.data;
  },

  async guardar(payload: FirmarEscrituraCliente): Promise<ApiResponse<FirmarEscrituraCliente>> {
    const response = await axiosClient.post<ApiResponse<FirmarEscrituraCliente>>(`${baseUrl}/Save`, payload);
    return response.data;
  },

  async avanzar(id_expediente: number): Promise<ApiResponse<unknown>> {
    const response = await axiosClient.post<ApiResponse<unknown>>(`${baseUrl}/Avanzar/${id_expediente}`);
    return response.data;
  },

  async getContactos(id_expediente: number): Promise<ApiResponse<FirmarEscrituraClienteContacto[]>> {
    const response = await axiosClient.get<ApiResponse<FirmarEscrituraClienteContacto[]>>(
      `${baseUrl}/Contactos/${id_expediente}`,
    );
    return response.data;
  },

  async crearContacto(
    id_expediente: number,
    payload: Partial<FirmarEscrituraClienteContacto>,
  ): Promise<ApiResponse<FirmarEscrituraClienteContacto>> {
    const response = await axiosClient.post<ApiResponse<FirmarEscrituraClienteContacto>>(
      `${baseUrl}/Save-Contacto/${id_expediente}`,
      payload,
    );
    return response.data;
  },
};
