import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type {
  Radicacion,
  RadicacionAntecedenteComprador,
  RadicacionAntecedenteCredito,
  RadicacionDatosComercial,
  RadicacionDatosOperacion,
} from '../models/radicacion';

const baseUrl = '/api/Radicacion';

const buildEmptyRadicacion = (id_expediente: number): Radicacion => ({
  id_radicacion: 0,
  id_expediente,
  is_active: true,
  row_status: true,
  created_by: 0,
  created_date: new Date().toISOString(),
  modified_by: null,
  modified_date: null,
  datos_operacion: {
    id_radicacion_datos_operacion: 0,
    id_radicacion: 0,
    id_expediente,
    is_active: true,
    row_status: true,
    created_by: 0,
    created_date: new Date().toISOString(),
    modified_by: null,
    modified_date: null,
  },
  antecedentes_comprador: [],
  antecedente_credito: null,
  datos_comercial: null,
});

export const radicacionService = {
  async getByExpediente(
    id_expediente: number,
  ): Promise<ApiResponse<Radicacion | null>> {
    const response = await axiosClient.get<ApiResponse<Radicacion | null>>(
      `${baseUrl}/GetByExpediente/${id_expediente}`,
    );

    return response.data;
  },

  async getDatosOperacionByExpediente(
    id_expediente: number,
  ): Promise<ApiResponse<RadicacionDatosOperacion | null>> {
    const response = await axiosClient.get<
      ApiResponse<RadicacionDatosOperacion | null>
    >(`${baseUrl}/GetDatosOperacionByExpediente/${id_expediente}`);

    return response.data;
  },

  async getAntecedentesCompradorByExpediente(
    id_expediente: number,
  ): Promise<ApiResponse<RadicacionAntecedenteComprador[] | null>> {
    const response = await axiosClient.get<
      ApiResponse<RadicacionAntecedenteComprador[] | null>
    >(`${baseUrl}/GetAntecedentesCompradorByExpediente/${id_expediente}`);

    return response.data;
  },

  async getAntecedenteCreditoByExpediente(
    id_expediente: number,
  ): Promise<ApiResponse<RadicacionAntecedenteCredito | null>> {
    const response = await axiosClient.get<
      ApiResponse<RadicacionAntecedenteCredito | null>
    >(`${baseUrl}/GetAntecedenteCreditoByExpediente/${id_expediente}`);

    return response.data;
  },

  async getDatosComercialByExpediente(
    id_expediente: number,
  ): Promise<ApiResponse<RadicacionDatosComercial | null>> {
    const response = await axiosClient.get<
      ApiResponse<RadicacionDatosComercial | null>
    >(`${baseUrl}/GetDatosComercialByExpediente/${id_expediente}`);

    return response.data;
  },

  async getFullByExpediente(
    id_expediente: number,
  ): Promise<ApiResponse<Radicacion | null>> {
    const [
      cabeceraResponse,
      datosOperacionResponse,
      antecedentesCompradorResponse,
      antecedenteCreditoResponse,
      datosComercialResponse,
    ] = await Promise.all([
      this.getByExpediente(id_expediente),
      this.getDatosOperacionByExpediente(id_expediente),
      this.getAntecedentesCompradorByExpediente(id_expediente),
      this.getAntecedenteCreditoByExpediente(id_expediente),
      this.getDatosComercialByExpediente(id_expediente),
    ]);

    const cabecera =
      cabeceraResponse.detail ?? buildEmptyRadicacion(id_expediente);

    return {
      status:
        cabeceraResponse.status &&
        datosOperacionResponse.status &&
        antecedentesCompradorResponse.status &&
        antecedenteCreditoResponse.status &&
        datosComercialResponse.status,
      message:
        cabeceraResponse.message ??
        datosOperacionResponse.message ??
        antecedentesCompradorResponse.message ??
        antecedenteCreditoResponse.message ??
        datosComercialResponse.message ??
        'Radicación obtenida correctamente.',
      detail: {
        ...cabecera,
        id_expediente,
        datos_operacion:
          datosOperacionResponse.detail ??
          cabecera.datos_operacion ??
          buildEmptyRadicacion(id_expediente).datos_operacion,
        antecedentes_comprador:
          antecedentesCompradorResponse.detail ??
          cabecera.antecedentes_comprador ??
          [],
        antecedente_credito:
          antecedenteCreditoResponse.detail ??
          cabecera.antecedente_credito ??
          null,
        datos_comercial:
          datosComercialResponse.detail ?? cabecera.datos_comercial ?? null,
      },
    };
  },

  async save(
    payload: Radicacion,
    idempotencyKey?: string,
  ): Promise<ApiResponse<Radicacion>> {
    const headers: Record<string, string> = {};
    if (idempotencyKey) {
      headers['Idempotency-Key'] = idempotencyKey;
    }

    const response = await axiosClient.post<ApiResponse<Radicacion>>(
      `${baseUrl}/Save`,
      payload,
      { headers },
    );

    return response.data;
  },

  async avanzar(id_expediente: number): Promise<ApiResponse<boolean>> {
    const response = await axiosClient.get<ApiResponse<boolean>>(
      `${baseUrl}/Avanzar/${id_expediente}`,
    );

    return response.data;
  },
};
