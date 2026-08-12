import { axiosClient } from "@/core/api/axiosClient";
import type { ApiResponse } from "@/core/api/models/ApiResponse";

import type {
  EsperarRespuestaOfertaBbva,
} from "../models/esperar_respuesta_oferta_bbva";

import type {
  EsperarRespuestaOfertaControles,
} from "../models/catalogo";


export const esperarRespuestaOfertaBbvaService = {

  async getByExpediente(
    id_expediente: number,
  ): Promise<ApiResponse<EsperarRespuestaOfertaBbva | null>> {

    const response =
      await axiosClient.get<ApiResponse<EsperarRespuestaOfertaBbva | null>>(
        `/api/EsperarRespuestaOfertaBbva/GetByExpediente/${id_expediente}`,
      );

    return response.data;
  },


  async getControles(): Promise<ApiResponse<EsperarRespuestaOfertaControles>> {

    const response =
      await axiosClient.get<ApiResponse<EsperarRespuestaOfertaControles>>(
        `/api/EsperarRespuestaOfertaBbva/controles`,
      );

    return response.data;
  },


  async save(
    payload: EsperarRespuestaOfertaBbva,
  ): Promise<ApiResponse<EsperarRespuestaOfertaBbva>> {

    const response =
      await axiosClient.post<ApiResponse<EsperarRespuestaOfertaBbva>>(
        `/api/EsperarRespuestaOfertaBbva/Save`,
        payload,
      );

    return response.data;
  },


  async avanzar(
    id_expediente: number,
  ): Promise<ApiResponse<any>> {

    const response =
      await axiosClient.get<ApiResponse<any>>(
        `/api/EsperarRespuestaOfertaBbva/Avanzar/${id_expediente}`,
      );

    return response.data;
  },

};