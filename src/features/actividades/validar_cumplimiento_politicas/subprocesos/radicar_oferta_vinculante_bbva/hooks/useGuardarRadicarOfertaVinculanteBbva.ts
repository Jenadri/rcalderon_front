
import { useMutation } from "@tanstack/react-query";
import { radicarOfertaVinculanteBbvaService } from "../api/radicarOfertaVinculanteBbvaService";
import type { RadicarOfertaVinculanteBbva } from "../models/radicar_oferta_vinculante_bbva";


export function useGuardarRadicarOfertaVinculanteBbva() {
  return useMutation({
    mutationFn: (
      payload: RadicarOfertaVinculanteBbva
    ) =>
      radicarOfertaVinculanteBbvaService.save(
        payload
      ),
  });
}

