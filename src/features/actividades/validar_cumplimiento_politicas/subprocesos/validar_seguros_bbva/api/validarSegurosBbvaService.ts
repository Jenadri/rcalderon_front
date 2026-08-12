

import { axiosClient } from "@/core/api/axiosClient";
import type { ApiResponse } from "@/core/api/models/ApiResponse";

import type {
  ValidarSegurosBbva,
} from "../models/validar_seguros_bbva";

import type {
  ValidarSegurosControles,
} from "../models/catalogo";


export const validarSegurosBbvaService = {

  async getByExpediente(
    id_expediente: number,
  ): Promise<ApiResponse<ValidarSegurosBbva | null>> {

    const response =
      await axiosClient.get<ApiResponse<ValidarSegurosBbva | null>>(
        `/api/ValidarSegurosBbvaCumplimiento/GetByExpediente/${id_expediente}`,
      );

    return response.data;
  },


  async getControles(
    id_expediente: number,
  ): Promise<ApiResponse<ValidarSegurosControles>> {

    const response =
      await axiosClient.get<ApiResponse<ValidarSegurosControles>>(
        `/api/ValidarSegurosBbvaCumplimiento/controles`,
      );

    return response.data;
  },


  async save(
    payload: ValidarSegurosBbva,
  ): Promise<ApiResponse<ValidarSegurosBbva>> {

    const response =
      await axiosClient.post<ApiResponse<ValidarSegurosBbva>>(
        `/api/ValidarSegurosBbvaCumplimiento/Save`,
        payload,
      );

    return response.data;
  },


  async avanzar(
    id_expediente: number,
  ): Promise<ApiResponse<any>> {

    const response =
      await axiosClient.get<ApiResponse<any>>(
        `/api/ValidarSegurosBbvaCumplimiento/Avanzar/${id_expediente}`,
      );

    return response.data;
  },

  async habilitarActividad(
    id_expediente: number,
  ): Promise<ApiResponse<ValidarSegurosBbva>> {

    const response =
      await axiosClient.post<ApiResponse<ValidarSegurosBbva>>(
        `/api/ValidarSegurosBbvaCumplimiento/HabilitarActividad/${id_expediente}`,
      );

    return response.data;
  },

};

