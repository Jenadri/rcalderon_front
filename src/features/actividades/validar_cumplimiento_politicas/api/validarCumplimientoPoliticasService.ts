import { axiosClient } from "@/core/api/axiosClient";
import type { ApiResponse } from "@/core/api/models/ApiResponse";
import type {
  AdicionarEscalamientoRequest,
  AvanzarValidarCumplimientoPoliticasResponse,
  ControlesValidarCumplimientoPoliticas,
  EscalamientoArea,
  EstadoActividadSubproceso,
  OrigenSubprocesoCumplimiento,
  ValidarCumplimientoPoliticasDetalle,
  ValidarCumplimientoPoliticasFormulario,
  ValidarCumplimientoPoliticasRequest,
} from "../models/validarCumplimientoPoliticas";

const baseUrl = "/api/ValidarCumplimientoPoliticas";

export const validarCumplimientoPoliticasService = {
  async getByExpediente(
    idExpediente: number,
  ): Promise<ApiResponse<ValidarCumplimientoPoliticasDetalle>> {
    const response = await axiosClient.get<
      ApiResponse<ValidarCumplimientoPoliticasDetalle>
    >(`${baseUrl}/GetByExpediente/${idExpediente}`);
    return response.data;
  },

  async getControles(
    idExpediente: number,
  ): Promise<ApiResponse<ControlesValidarCumplimientoPoliticas>> {
    const response = await axiosClient.get<
      ApiResponse<ControlesValidarCumplimientoPoliticas>
    >(`${baseUrl}/GetControles/${idExpediente}`);
    return response.data;
  },

  async getOrigenSubproceso(idExpediente: number): Promise<ApiResponse<OrigenSubprocesoCumplimiento>> {
    const response = await axiosClient.get<ApiResponse<OrigenSubprocesoCumplimiento>>(`${baseUrl}/GetOrigenSubproceso/${idExpediente}`);
    return response.data;
  },

  async getEstadosActividades(
    idExpediente: number,
  ): Promise<ApiResponse<EstadoActividadSubproceso[]>> {
    const response = await axiosClient.get<ApiResponse<EstadoActividadSubproceso[]>>(
      `${baseUrl}/GetEstadosActividades/${idExpediente}`,
    );
    return response.data;
  },

  async guardar(
    payload: ValidarCumplimientoPoliticasRequest,
  ): Promise<ApiResponse<ValidarCumplimientoPoliticasFormulario>> {
    const response = await axiosClient.post<
      ApiResponse<ValidarCumplimientoPoliticasFormulario>
    >(`${baseUrl}/Save`, payload);
    return response.data;
  },

  async adicionarEscalamiento(
    idExpediente: number,
    payload: AdicionarEscalamientoRequest,
  ): Promise<ApiResponse<EscalamientoArea>> {
    const response = await axiosClient.post<ApiResponse<EscalamientoArea>>(
      `${baseUrl}/AdicionarEscalamiento/${idExpediente}`,
      payload,
    );
    return response.data;
  },

  async avanzar(idExpediente: number): Promise<ApiResponse<AvanzarValidarCumplimientoPoliticasResponse>> {
    const response = await axiosClient.get<ApiResponse<AvanzarValidarCumplimientoPoliticasResponse>>(`${baseUrl}/Avanzar/${idExpediente}`);
    return response.data;
  },
};
