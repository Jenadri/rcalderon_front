import { axiosClient } from "@/core/api/axiosClient";
import type { ApiResponse } from "@/core/api/models/ApiResponse";

import type {
    CartaCompromiso,
    CartaCompromisoHistorico,
    GenerarCartaCompromiso,
} from "../models/carta_compromiso";

export const cartaCompromisoService = {
    async getHistoricoByExpediente(
        id_expediente: number,
    ): Promise<ApiResponse<CartaCompromisoHistorico[]>> {
        const response =
            await axiosClient.get<ApiResponse<CartaCompromisoHistorico[]>>(
                `/api/CartaCompromiso/${id_expediente}`,
            );

        return response.data;
    },

    async getControles(
        id_expediente: number,
    ): Promise<ApiResponse<any>> {
        const response =
            await axiosClient.get<ApiResponse<any>>(
                `/api/CartaCompromiso/${id_expediente}/controles`,
            );

        return response.data;
    },

    async generar(
        id_expediente: number,
        payload: GenerarCartaCompromiso,
    ): Promise<ApiResponse<CartaCompromiso>> {
        const response =
            await axiosClient.post<ApiResponse<CartaCompromiso>>(
                `/api/CartaCompromiso/${id_expediente}/generar`,
                payload,
            );

        return response.data;
    },

    async descargarPdf(
        id_expediente: number,
        id: number,
    ): Promise<Blob> {
        const response = await axiosClient.get(
            `/api/CartaCompromiso/${id_expediente}/descargar-pdf/${id}`,
            {
                responseType: "blob",
            }
        );

        return response.data;
    },
};