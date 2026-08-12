import { useMutation, useQueryClient } from "@tanstack/react-query";
import { esperarRespuestaOfertaBbvaService } from "../api/esperarRespuestaOfertaBbvaService";
import type { EsperarRespuestaOfertaBbva } from "../models/esperar_respuesta_oferta_bbva";

export function useGuardarEsperarRespuestaOfertaBbva() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (model: EsperarRespuestaOfertaBbva) =>
      esperarRespuestaOfertaBbvaService.save(model),

    onSuccess: async (response, model) => {
      await queryClient.invalidateQueries({
        queryKey: ["esperar-respuesta-oferta", model.id_expediente],
      });
    },
  });
}