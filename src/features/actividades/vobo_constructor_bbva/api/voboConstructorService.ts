import { axiosClient } from "@/core/api/axiosClient";
import type { ApiResponse } from "@/core/api/models/ApiResponse";

import type {
  VoboConstructorBbva,
} from "../models/vobo_constructor_bbva";
import { VoboConstructorControles } from "../models/catalogo";


export const voboConstructorService = {

  async getByExpediente(
    id_expediente: number,
  ): Promise<ApiResponse<VoboConstructorBbva | null>> {

    const response =
      await axiosClient.get<ApiResponse<VoboConstructorBbva | null>>(
        `/api/VoboConstructor/GetByExpediente/${id_expediente}`,
      );

    return response.data;
  },

  async getControles(
    id_expediente: number,
  ): Promise<ApiResponse<VoboConstructorControles>> {
    const response = await axiosClient.get<ApiResponse<VoboConstructorControles>>(
      `/api/VoboConstructor/controles`,
    );
    return response.data;
  },


  async save(
    payload: VoboConstructorBbva,
  ): Promise<ApiResponse<VoboConstructorBbva>> {

    const response =
      await axiosClient.post<ApiResponse<VoboConstructorBbva>>(
        `/api/VoboConstructor/Save`,
        payload,
      );

    return response.data;
  },


  async avanzar(
    id_expediente: number,
  ): Promise<ApiResponse<any>> {

    const response =
      await axiosClient.get<ApiResponse<any>>(
        `/api/VoboConstructor/Avanzar/${id_expediente}`,
      );

    return response.data;
  },

};