import { useMutation, useQueryClient } from "@tanstack/react-query";
import { validarSegurosBbvaService } from "../api/validarSegurosBbvaService";
import type { ValidarSegurosBbva } from "../models/validar_seguros_bbva";

export function useGuardarValidarSegurosBbva() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (model: ValidarSegurosBbva) =>
      validarSegurosBbvaService.save(model),

    onSuccess: async (_response, variables) => {
      await queryClient.invalidateQueries({
        queryKey: ["validar-seguros", variables.id_expediente],
      });
    },
  });
}