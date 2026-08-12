import { axiosClient } from "@/core/api/axiosClient";
import type { ApiResponse } from "@/core/api/models/ApiResponse";

import type {
  GestionarControlGarantiasBbva,
  HistorialInteraccionesGarantiasDTO,
} from "../models/gestionar_control_garantias_bbva";

import type {
  GestionarControlGarantiasControles,
} from "../models/catalogo";


export const gestionarControlGarantiasBbvaService = {

  async getByExpediente(
    id_expediente: number,
  ): Promise<ApiResponse<GestionarControlGarantiasBbva | null>> {

    const response =
      await axiosClient.get<ApiResponse<GestionarControlGarantiasBbva | null>>(
        `/api/GestionarControlGarantiasBbva/GetByExpediente/${id_expediente}`,
      );

    return response.data;
  },


  async getControles(
    id_expediente: number,
  ): Promise<ApiResponse<GestionarControlGarantiasControles>> {

    const response =
      await axiosClient.get<ApiResponse<GestionarControlGarantiasControles>>(
        `/api/GestionarControlGarantiasBbva/controles`,
      );

    return response.data;
  },

  async getHistorialInteracciones(
    id_expediente: number,
  ): Promise<ApiResponse<HistorialInteraccionesGarantiasDTO[]>> {

    const response =
      await axiosClient.get<
        ApiResponse<HistorialInteraccionesGarantiasDTO[]>
      >(
        `/api/GestionarControlGarantiasBbva/GetHistorialInteracciones/${id_expediente}`,
      );

    return response.data;
  },


  async save(
    payload: GestionarControlGarantiasBbva,
  ): Promise<ApiResponse<GestionarControlGarantiasBbva>> {

    const response =
      await axiosClient.post<ApiResponse<GestionarControlGarantiasBbva>>(
        `/api/GestionarControlGarantiasBbva/Save`,
        payload,
      );

    return response.data;
  },


  async avanzar(
    id_expediente: number,
  ): Promise<ApiResponse<any>> {

    const response =
      await axiosClient.get<ApiResponse<any>>(
        `/api/GestionarControlGarantiasBbva/Avanzar/${id_expediente}`,
      );

    return response.data;
  }

};