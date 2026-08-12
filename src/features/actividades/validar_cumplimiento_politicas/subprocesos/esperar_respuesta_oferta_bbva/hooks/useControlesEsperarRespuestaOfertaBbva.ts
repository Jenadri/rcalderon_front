
import { useQuery } from "@tanstack/react-query";
import { esperarRespuestaOfertaBbvaService } from "../api/esperarRespuestaOfertaBbvaService";


export function useControlesEsperarRespuestaOfertaBbva() {
  return useQuery({
    queryKey: [
      "esperar-respuesta-oferta-controles",
    ],
    queryFn: () =>
      esperarRespuestaOfertaBbvaService.getControles(),
  });

}

