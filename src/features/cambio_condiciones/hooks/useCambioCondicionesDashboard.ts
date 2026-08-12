import { useQuery } from "@tanstack/react-query";
import type { ApiResponse } from "@/core/api/models/ApiResponse";
import type { CambioCondicionesDTO } from "../models/CambioCondicionesDTO";
import { cambioCondicionesService } from "../api/cambioCondicionesService";

export function useCambioCondicionesDashboard() {
  return useQuery<ApiResponse<CambioCondicionesDTO[]>>({
    queryKey: ["cambio_condiciones_dashboard"],
    queryFn: () => cambioCondicionesService.getPendientes(),
  });
}
