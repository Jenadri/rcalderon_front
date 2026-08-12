
import { useMutation } from "@tanstack/react-query";
import { esperarRespuestaOfertaBbvaService } from "../api/esperarRespuestaOfertaBbvaService";
import type { EsperarRespuestaOfertaBbva } from "../models/esperar_respuesta_oferta_bbva";


export function useGuardarEsperarRespuestaOfertaBbva() {
  return useMutation({
    mutationFn: (
      payload: EsperarRespuestaOfertaBbva
    ) =>
      esperarRespuestaOfertaBbvaService.save(
        payload
      ),
  });

}

