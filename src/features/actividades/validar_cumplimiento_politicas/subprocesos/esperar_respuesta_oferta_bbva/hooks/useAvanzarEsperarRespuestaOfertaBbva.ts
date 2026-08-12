
import { useMutation } from "@tanstack/react-query";
import { esperarRespuestaOfertaBbvaService } from "../api/esperarRespuestaOfertaBbvaService";


export function useAvanzarEsperarRespuestaOfertaBbva() {
  return useMutation({
    mutationFn: (
      id_expediente: number
    ) =>
      esperarRespuestaOfertaBbvaService.avanzar(
        id_expediente
      ),
  });

}

