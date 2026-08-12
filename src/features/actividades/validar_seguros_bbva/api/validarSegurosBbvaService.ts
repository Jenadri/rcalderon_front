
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
        `/api/ValidarSegurosBbva/GetByExpediente/${id_expediente}`,
      );

    return response.data;
  },


  async getControles(
    id_expediente: number,
  ): Promise<ApiResponse<ValidarSegurosControles>> {

    const response =
      await axiosClient.get<ApiResponse<ValidarSegurosControles>>(
        `/api/ValidarSegurosBbva/controles`,
      );

    return response.data;
  },


  async save(
    payload: ValidarSegurosBbva,
  ): Promise<ApiResponse<ValidarSegurosBbva>> {

    const response =
      await axiosClient.post<ApiResponse<ValidarSegurosBbva>>(
        `/api/ValidarSegurosBbva/Save`,
        payload,
      );

    return response.data;
  },


  async avanzar(
    id_expediente: number,
  ): Promise<ApiResponse<any>> {

    const response =
      await axiosClient.get<ApiResponse<any>>(
        `/api/ValidarSegurosBbva/Avanzar/${id_expediente}`,
      );

    return response.data;
  },

  async habilitarActividad(
    id_expediente: number,
  ): Promise<ApiResponse<ValidarSegurosBbva>> {

    const response =
      await axiosClient.post<ApiResponse<ValidarSegurosBbva>>(
        `/api/ValidarSegurosBbva/HabilitarActividad/${id_expediente}`,
      );

    return response.data;
  },

};