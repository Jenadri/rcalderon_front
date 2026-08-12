import { useMutation, useQueryClient } from "@tanstack/react-query";
import { radicarOfertaVinculanteBbvaService } from "../api/radicarOfertaVinculanteBbvaService";
import type { RadicarOfertaVinculanteBbva } from "../models/radicar_oferta_vinculante_bbva";

export function useGuardarRadicarOfertaVinculanteBbva() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RadicarOfertaVinculanteBbva) =>
      radicarOfertaVinculanteBbvaService.save(payload),

    onSuccess: async (_response, variables) => {
      await queryClient.invalidateQueries({
        queryKey: ["radicar-oferta-vinculante", variables.id_expediente],
      });
    },
  });
}