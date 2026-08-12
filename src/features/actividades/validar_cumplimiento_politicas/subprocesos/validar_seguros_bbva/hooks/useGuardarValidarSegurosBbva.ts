
import { useMutation } from "@tanstack/react-query";
import { validarSegurosBbvaService } from "../api/validarSegurosBbvaService";
import type { ValidarSegurosBbva } from "../models/validar_seguros_bbva";

export function useGuardarValidarSegurosBbva() {
  return useMutation({
    mutationFn: (
      model: ValidarSegurosBbva
    ) =>
      validarSegurosBbvaService.save(
        model
      ),
  });
}

