import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { DevolucionVbComercialCumplimientoData } from
  '../models/devolucion_vb_comercial_cumplimiento';
import type { DevolucionVbComercialCumplimientoCatalogos } from
  '../models/catalogos';
import type {
  AvanzarDevolucionVbComercialCumplimientoResponse,
  DevolucionVbComercialCumplimientoApiDetail,
} from '../models/devolucion_vb_comercial_cumplimiento.response';

const baseUrl = '/api/DevolucionVbComercialCumplimiento';

export const devolucionVbComercialCumplimientoService = {
  async getByExpediente(
    id_expediente: number,
  ): Promise<ApiResponse<DevolucionVbComercialCumplimientoApiDetail | null>> {
    const response = await axiosClient.get<
      ApiResponse<DevolucionVbComercialCumplimientoApiDetail | null>
    >(`${baseUrl}/${id_expediente}`);

    return response.data;
  },

  async getControles(): Promise<
    ApiResponse<DevolucionVbComercialCumplimientoCatalogos>
  > {
    const response = await axiosClient.get<
      ApiResponse<DevolucionVbComercialCumplimientoCatalogos>
    >(`${baseUrl}/controles`);

    return response.data;
  },

  async save(
    payload: DevolucionVbComercialCumplimientoData,
  ): Promise<ApiResponse<DevolucionVbComercialCumplimientoData>> {
    const response = await axiosClient.post<
      ApiResponse<DevolucionVbComercialCumplimientoData>
    >(`${baseUrl}/Save`, payload);

    return response.data;
  },

  async avanzar(
    id_expediente: number,
    confirmar_cierre: boolean,
  ): Promise<ApiResponse<AvanzarDevolucionVbComercialCumplimientoResponse>> {
    const response = await axiosClient.post<
      ApiResponse<AvanzarDevolucionVbComercialCumplimientoResponse>
    >(`${baseUrl}/Avanzar/${id_expediente}`, null, {
      params: { confirmar_cierre },
    });

    return response.data;
  },
};
