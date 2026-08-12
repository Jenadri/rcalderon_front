import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ControlesValidarInformacion } from
  '../../validar_informacion/models/catalogo';
import type {
  DefinirInmuebleSubprocesoAvanzarResponse,
  DefinirInmuebleSubprocesoBBVA,
} from '../models/definir_inmueble_subproceso';

const baseUrl = '/api/definir-inmueble-subproceso';

export const definirInmuebleSubprocesoService = {
  async getByExpediente(
    id_expediente: number,
  ): Promise<ApiResponse<DefinirInmuebleSubprocesoBBVA | null>> {
    const response = await axiosClient.get<
      ApiResponse<DefinirInmuebleSubprocesoBBVA | null>
    >(`${baseUrl}/${id_expediente}`);
    return response.data;
  },

  async getControles(): Promise<ApiResponse<ControlesValidarInformacion>> {
    const response = await axiosClient.get<ApiResponse<ControlesValidarInformacion>>(
      `${baseUrl}/controles`,
    );
    return response.data;
  },

  async guardar(
    payload: DefinirInmuebleSubprocesoBBVA,
  ): Promise<ApiResponse<DefinirInmuebleSubprocesoBBVA>> {
    const response = await axiosClient.post<
      ApiResponse<DefinirInmuebleSubprocesoBBVA>
    >(`${baseUrl}/guardar`, payload);
    return response.data;
  },

  async avanzar(
    id_expediente: number,
    confirmar = false,
  ): Promise<ApiResponse<DefinirInmuebleSubprocesoAvanzarResponse>> {
    const response = await axiosClient.post<
      ApiResponse<DefinirInmuebleSubprocesoAvanzarResponse>
    >(
      `${baseUrl}/${id_expediente}/avanzar`,
      { confirmar },
      {
        // Este cierre puede completar Definir Inmueble, Gestionar
        // Escalamientos, Gestión de Subprocesos y abrir Cumplimientos.
        // Se amplía únicamente este request, no el timeout global.
        timeout: 120000,
      },
    );
    return response.data;
  },
};
