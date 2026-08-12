import { axiosClient } from "@/core/api/axiosClient";
import type { ApiResponse } from "@/core/api/models/ApiResponse";
import type { CambioCondicionesDTO } from "../models/CambioCondicionesDTO";

interface CambioCondicionesApiDTO {
  cambio_condiciones_id: number;
  id_folio_nuevo: number;
  id_folio_activo: number;
  numero_identificacion_titular: string | null;
  nombre_titular: string | null;
  estado: string;
  fecha_match: string;
}

// La bandeja solo lista casos PENDIENTE, así que el estatus siempre se
// muestra como "Evaluar Condición" (etiqueta amigable del código de estado).
function mapToCambioCondicionesDTO(
  item: CambioCondicionesApiDTO
): CambioCondicionesDTO {
  return {
    id_folio_nuevo: item.id_folio_nuevo,
    id_folio_activo: item.id_folio_activo,
    cedula_titular: item.numero_identificacion_titular ?? "",
    nombre_cliente: item.nombre_titular ?? "",
    estatus: "Evaluar Condición",
    fecha_ingreso: item.fecha_match ? item.fecha_match.split("T")[0] : "",
  };
}

export const cambioCondicionesService = {
  async getPendientes(): Promise<ApiResponse<CambioCondicionesDTO[]>> {
    const response = await axiosClient.get<ApiResponse<CambioCondicionesApiDTO[]>>(
      "/api/CambioCondiciones/GetPendientes"
    );

    return {
      ...response.data,
      detail: (response.data.detail ?? []).map(mapToCambioCondicionesDTO),
    };
  },

  async getByFolioNuevo(
    idFolioNuevo: number
  ): Promise<ApiResponse<CambioCondicionesDTO | null>> {
    const response = await axiosClient.get<ApiResponse<CambioCondicionesApiDTO>>(
      `/api/CambioCondiciones/GetByFolioNuevo/${idFolioNuevo}`
    );

    return {
      ...response.data,
      detail: response.data.detail
        ? mapToCambioCondicionesDTO(response.data.detail)
        : null,
    };
  },

  async resolverCreditoNuevo(idFolioNuevo: number): Promise<ApiResponse<unknown>> {
    const response = await axiosClient.post<ApiResponse<unknown>>(
      "/api/CambioCondiciones/ResolverCreditoNuevo",
      { id_folio_nuevo: idFolioNuevo }
    );

    return response.data;
  },
};
