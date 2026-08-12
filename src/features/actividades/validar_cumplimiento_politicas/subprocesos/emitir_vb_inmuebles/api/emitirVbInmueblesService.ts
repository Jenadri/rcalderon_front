
import { axiosClient } from "@/core/api/axiosClient";
import type { ApiResponse } from "@/core/api/models/ApiResponse";
import type {
  EmitirVbInmueblesConEncabezado,
  EmitirVbInmueblesFormulario,
  GuardarEmitirVbInmueblesRequest,
} from "../models/emitir_vb_inmuebles";
import type { EmitirVbInmueblesCatalogos } from "../models/catalogos";

const baseUrl = "/api/EmitirVbInmueblesCumplimiento";

export const emitirVbInmueblesService = {
  async getByExpediente(
    id_expediente: number,
  ): Promise<ApiResponse<EmitirVbInmueblesConEncabezado>> {
    const response = await axiosClient.get<
      ApiResponse<EmitirVbInmueblesConEncabezado>
    >(`${baseUrl}/GetByExpediente/${id_expediente}`);
    return response.data;
  },

  async getControles(): Promise<ApiResponse<EmitirVbInmueblesCatalogos>> {
    const response = await axiosClient.get<ApiResponse<EmitirVbInmueblesCatalogos>>(
      `${baseUrl}/GetControles`,
    );
    return response.data;
  },

  async save(
    payload: GuardarEmitirVbInmueblesRequest,
  ): Promise<ApiResponse<EmitirVbInmueblesFormulario>> {
    const response = await axiosClient.post<
      ApiResponse<EmitirVbInmueblesFormulario>
    >(`${baseUrl}/Save`, payload);
    return response.data;
  },

  async avanzar(id_expediente: number): Promise<ApiResponse<unknown>> {
    const response = await axiosClient.get<ApiResponse<unknown>>(
      `${baseUrl}/Avanzar/${id_expediente}`,
    );
    return response.data;
  },
};


