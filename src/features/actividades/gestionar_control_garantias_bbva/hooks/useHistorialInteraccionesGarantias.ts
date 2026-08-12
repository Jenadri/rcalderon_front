import { useQuery } from "@tanstack/react-query";

import { gestionarControlGarantiasBbvaService } from "../api/gestionarControlGarantiasBbvaService";

export const useHistorialInteraccionesGarantias = (
  id_expediente?: number,
) => {

  return useQuery({
    queryKey: [
      "historial-interacciones-garantias",
      id_expediente,
    ],

    enabled: !!id_expediente,

    queryFn: async () => {

      const response =
        await gestionarControlGarantiasBbvaService.getHistorialInteracciones(
          id_expediente!,
        );

      return response.detail ?? [];
    },
  });
};