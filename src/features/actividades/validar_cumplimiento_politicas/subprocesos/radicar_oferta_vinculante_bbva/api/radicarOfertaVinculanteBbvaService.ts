
import { axiosClient } from "@/core/api/axiosClient";
import type { ApiResponse } from "@/core/api/models/ApiResponse";

import type {
  RadicarOfertaVinculanteBbva,
} from "../models/radicar_oferta_vinculante_bbva";

import type {
  RadicarOfertaVinculanteControles,
} from "../models/catalogo";


export const radicarOfertaVinculanteBbvaService = {

  async getByExpediente(
    id_expediente: number,
  ): Promise<ApiResponse<RadicarOfertaVinculanteBbva | null>> {

    const response =
      await axiosClient.get<ApiResponse<RadicarOfertaVinculanteBbva | null>>(
        `/api/RadicarOfertaVinculanteBbvaCumplimiento/GetByExpediente/${id_expediente}`,
      );

    return response.data;
  },


  async getControles(): Promise<ApiResponse<RadicarOfertaVinculanteControles>> {

    const response =
      await axiosClient.get<ApiResponse<RadicarOfertaVinculanteControles>>(
        `/api/RadicarOfertaVinculanteBbvaCumplimiento/controles`,
      );

    return response.data;
  },


  async save(
    payload: RadicarOfertaVinculanteBbva,
  ): Promise<ApiResponse<RadicarOfertaVinculanteBbva>> {

    const response =
      await axiosClient.post<ApiResponse<RadicarOfertaVinculanteBbva>>(
        `/api/RadicarOfertaVinculanteBbvaCumplimiento/Save`,
        payload,
      );

    return response.data;
  },


  async avanzar(
    id_expediente: number,
  ): Promise<ApiResponse<any>> {

    const response =
      await axiosClient.get<ApiResponse<any>>(
        `/api/RadicarOfertaVinculanteBbvaCumplimiento/Avanzar/${id_expediente}`,
      );

    return response.data;
  },

};

