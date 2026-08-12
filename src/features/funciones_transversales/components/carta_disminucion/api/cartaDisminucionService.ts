import { axiosClient } from "@/core/api/axiosClient";
import type { ApiResponse } from "@/core/api/models/ApiResponse";

const baseUrl = "/api/CartaDisminucionBbva";

export interface CartaDisminucionBbva {
  id: number;
  id_expediente: number;
  id_tipo_sub_producto: string;
  monto_original: number | null;
  monto_actualizado: number | null;
  nombre_archivo_docx: string | null;
  nombre_archivo_pdf: string | null;
  url_docx: string | null;
  url_pdf: string | null;
  estado: string;
  error_detalle: string | null;
  version: number;
  created_date: string | null;
  modified_date: string | null;
}

export interface GenerarCartaDisminucionRequest {
  monto_actualizado: number;
}

export const cartaDisminucionService = {
  async getByExpediente(
    id_expediente: number,
  ): Promise<ApiResponse<CartaDisminucionBbva | null>> {
    const response = await axiosClient.get<
      ApiResponse<CartaDisminucionBbva | null>
    >(`${baseUrl}/GetByExpediente/${id_expediente}`);

    return response.data;
  },

  async getHistorico(
    id_expediente: number,
  ): Promise<ApiResponse<CartaDisminucionBbva[]>> {
    const response = await axiosClient.get<
      ApiResponse<CartaDisminucionBbva[]>
    >(`${baseUrl}/Historico/${id_expediente}`);

    return response.data;
  },

  async generar(
    id_expediente: number,
    payload: GenerarCartaDisminucionRequest,
  ): Promise<ApiResponse<null>> {
    const response = await axiosClient.post<ApiResponse<null>>(
      `${baseUrl}/${id_expediente}/Generar`,
      payload,
    );

    return response.data;
  },
};
