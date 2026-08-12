import { useMutation, useQueryClient } from "@tanstack/react-query";
import { validarOfertaVinculanteBbvaService } from "../api/validarOfertaVinculanteBbvaService";
import type { ValidarOfertaVinculanteBbva } from "../models/validar_oferta_vinculante_bbva";

export function useGuardarValidarOfertaVinculanteBbva() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (model: ValidarOfertaVinculanteBbva) =>
      validarOfertaVinculanteBbvaService.save(model),

    onSuccess: async (_response, model) => {
      await queryClient.invalidateQueries({
        queryKey: ["validar-oferta-vinculante", model.id_expediente],
      });
    },
  });
}