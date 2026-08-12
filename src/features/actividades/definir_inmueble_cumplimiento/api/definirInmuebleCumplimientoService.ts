import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ControlesValidarInformacion } from
  '../../validar_informacion/models/catalogo';
import type {
  DefinirInmuebleCumplimientoAvanzarResponse,
  DefinirInmuebleCumplimientoBBVA,
  DefinirInmuebleCumplimientoDetalle,
} from '../models/definir_inmueble_cumplimiento';

const baseUrl = '/api/definir-inmueble-cumplimiento';

export const definirInmuebleCumplimientoService = {
  async getByExpediente(
    id_expediente: number,
  ): Promise<ApiResponse<DefinirInmuebleCumplimientoDetalle | null>> {
    const response = await axiosClient.get<
      ApiResponse<DefinirInmuebleCumplimientoDetalle | null>
    >(`${baseUrl}/GetByExpediente/${id_expediente}`);
    return response.data;
  },

  async getControles(): Promise<ApiResponse<ControlesValidarInformacion>> {
    const response = await axiosClient.get<
      ApiResponse<ControlesValidarInformacion>
    >(`${baseUrl}/Controles`);
    return response.data;
  },

  async guardar(
    payload: DefinirInmuebleCumplimientoBBVA,
  ): Promise<ApiResponse<DefinirInmuebleCumplimientoBBVA>> {
    const body = {
      id: payload.id ?? 0,
      id_expediente: payload.id_expediente,
      cliente_cuenta_inmueble_definido:
        payload.cliente_cuenta_inmueble_definido ?? false,
      constructora: payload.constructora || null,
      fecha_estimada_entrega: payload.fecha_estimada_entrega || null,
      estatus_general: payload.estatus_general || null,
      motivo_devolucion: payload.motivo_devolucion || null,
      observaciones: payload.observaciones || null,
    };

    const response = await axiosClient.post<
      ApiResponse<DefinirInmuebleCumplimientoBBVA>
    >(`${baseUrl}/Save`, body);
    return response.data;
  },

  async avanzar(
    id_expediente: number,
  ): Promise<ApiResponse<DefinirInmuebleCumplimientoAvanzarResponse>> {
    const response = await axiosClient.post<
      ApiResponse<DefinirInmuebleCumplimientoAvanzarResponse>
    >(`${baseUrl}/Avanzar/${id_expediente}`);
    return response.data;
  },
};
