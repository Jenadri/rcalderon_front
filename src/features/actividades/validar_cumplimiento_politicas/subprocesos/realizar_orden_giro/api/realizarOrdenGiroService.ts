
import { axiosClient } from "@/core/api/axiosClient";
import type { ApiResponse } from "@/core/api/models/ApiResponse";
import type {
  GuardarRealizarOrdenGiroRequest,
} from "../models/realizar_orden_giro";
import type { RealizarOrdenGiroCatalogos } from "../models/catalogos";

const baseUrl = "/api/RealizarOrdenGiroCumplimiento";

export const realizarOrdenGiroService = {
  async getByExpedienteConEncabezado(
    id_expediente: number,
  ): Promise<ApiResponse<unknown>> {
    const response = await axiosClient.get<ApiResponse<unknown>>(
      `${baseUrl}/GetByExpediente/${id_expediente}`,
    );
    return response.data;
  },

  async getControles(): Promise<ApiResponse<RealizarOrdenGiroCatalogos>> {
    const response = await axiosClient.get<ApiResponse<RealizarOrdenGiroCatalogos>>(
      `${baseUrl}/Controles`,
    );
    return response.data;
  },

  async save(
    payload: GuardarRealizarOrdenGiroRequest,
  ): Promise<ApiResponse<unknown>> {
    const response = await axiosClient.post<ApiResponse<unknown>>(
      `${baseUrl}/Save`,
      payload,
    );
    return response.data;
  },

  async avanzar(id_expediente: number): Promise<ApiResponse<unknown>> {
    const response = await axiosClient.post<ApiResponse<unknown>>(
      `${baseUrl}/Avanzar/${id_expediente}`,
    );
    return response.data;
  },
};


