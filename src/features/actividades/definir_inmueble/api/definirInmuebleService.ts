import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ControlesValidarInformacion } from
  '../../validar_informacion/models/catalogo';
import type {
  DefinirInmuebleAvanzarResponse,
  DefinirInmuebleBBVA,
} from '../models/definir_inmueble';

const baseUrl = '/api/definir-inmueble';

export const definirInmuebleService = {
  /**
   * Obtiene la informacion del inmueble asociada a un expediente.
   * @param id_expediente Identificador del expediente consultado.
   * @returns Respuesta de la API con la informacion del inmueble, si existe.
   */
  async getByExpediente(
    id_expediente: number,
  ): Promise<ApiResponse<DefinirInmuebleBBVA | null>> {
    const response = await axiosClient.get<ApiResponse<DefinirInmuebleBBVA | null>>(
      `${baseUrl}/GetByExpediente/${id_expediente}`,
    );
    return response.data;
  },

  /**
   * Obtiene los controles disponibles para definir el inmueble.
   * @returns Respuesta de la API con el catalogo de controles.
   */
  async getControles(): Promise<ApiResponse<ControlesValidarInformacion>> {
    const response = await axiosClient.get<ApiResponse<ControlesValidarInformacion>>(
      `${baseUrl}/Controles`,
    );
    return response.data;
  },

  /**
   * Guarda la informacion definida para el inmueble.
   * @param payload Informacion del inmueble que se debe persistir.
   * @returns Respuesta de la API con la informacion guardada.
   */
  async guardar(
    payload: DefinirInmuebleBBVA,
  ): Promise<ApiResponse<DefinirInmuebleBBVA>> {
    const response = await axiosClient.post<ApiResponse<DefinirInmuebleBBVA>>(
      `${baseUrl}/Save`,
      payload,
    );
    return response.data;
  },

  /**
   * Avanza el expediente desde la actividad de definicion del inmueble.
   * @param id_expediente Identificador del expediente que se debe avanzar.
   * @param confirmar Indica si se confirma el avance solicitado.
   * @returns Respuesta de la API con el resultado del avance.
   */
  async avanzar(
    id_expediente: number,
    confirmar = false,
  ): Promise<ApiResponse<DefinirInmuebleAvanzarResponse>> {
    const response = await axiosClient.post<
      ApiResponse<DefinirInmuebleAvanzarResponse>
    >(`${baseUrl}/Avanzar/${id_expediente}`, { confirmar });
    return response.data;
  },
};
