
import { axiosClient } from "@/core/api/axiosClient";
import type { ApiResponse } from "@/core/api/models/ApiResponse";

import type {
  ValidarOfertaVinculanteBbva,
} from "../models/validar_oferta_vinculante_bbva";

import type {
  ValidarOfertaVinculanteControles,
} from "../models/catalogo";


export const validarOfertaVinculanteBbvaService = {

  async getByExpediente(
    id_expediente: number,
  ): Promise<ApiResponse<ValidarOfertaVinculanteBbva | null>> {

    const response =
      await axiosClient.get<ApiResponse<ValidarOfertaVinculanteBbva | null>>(
        `/api/ValidarOfertaVinculanteBbvaCumplimiento/GetByExpediente/${id_expediente}`,
      );

    return response.data;
  },


  async getControles(
    id_expediente: number,
  ): Promise<ApiResponse<ValidarOfertaVinculanteControles>> {

    const response =
      await axiosClient.get<ApiResponse<ValidarOfertaVinculanteControles>>(
        `/api/ValidarOfertaVinculanteBbvaCumplimiento/controles`,
      );

    return response.data;
  },


  async save(
    payload: ValidarOfertaVinculanteBbva,
  ): Promise<ApiResponse<ValidarOfertaVinculanteBbva>> {

    const response =
      await axiosClient.post<ApiResponse<ValidarOfertaVinculanteBbva>>(
        `/api/ValidarOfertaVinculanteBbvaCumplimiento/Save`,
        payload,
      );

    return response.data;
  },


  async avanzar(
    id_expediente: number,
  ): Promise<ApiResponse<any>> {

    const response =
      await axiosClient.get<ApiResponse<any>>(
        `/api/ValidarOfertaVinculanteBbvaCumplimiento/Avanzar/${id_expediente}`,
      );

    return response.data;
  },

};

