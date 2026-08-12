import { useQuery } from "@tanstack/react-query";
import type { ApiResponse } from "@/core/api/models/ApiResponse";
import type { CambioCondicionesDTO } from "../models/CambioCondicionesDTO";
import { cambioCondicionesService } from "../api/cambioCondicionesService";

export function useCambioCondicionesDetalle(idFolioNuevo: number) {
  return useQuery<ApiResponse<CambioCondicionesDTO | null>>({
    queryKey: ["cambio_condiciones_detalle", idFolioNuevo],
    queryFn: () => cambioCondicionesService.getByFolioNuevo(idFolioNuevo),
    enabled: idFolioNuevo > 0,
  });
}
