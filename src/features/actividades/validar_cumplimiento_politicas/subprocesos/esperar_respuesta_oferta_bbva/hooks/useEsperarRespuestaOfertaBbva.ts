
import { useQuery } from "@tanstack/react-query";
import { esperarRespuestaOfertaBbvaService } from "../api/esperarRespuestaOfertaBbvaService";


export function useEsperarRespuestaOfertaBbva(
  id_expediente: number,
) {
  return useQuery({
    queryKey: [
      "esperar-respuesta-oferta",
      id_expediente,
    ],
    queryFn: () =>
      esperarRespuestaOfertaBbvaService.getByExpediente(
        id_expediente
      ),
    enabled: !!id_expediente,
  });
}

