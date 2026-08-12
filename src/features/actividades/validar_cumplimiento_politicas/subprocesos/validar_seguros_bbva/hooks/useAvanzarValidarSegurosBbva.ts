
import { useMutation } from "@tanstack/react-query";
import { validarSegurosBbvaService } from "../api/validarSegurosBbvaService";

export function useAvanzarValidarSegurosBbva() {
  return useMutation({
    mutationFn: (
      id_expediente: number
    ) =>
      validarSegurosBbvaService.avanzar(
        id_expediente
      ),
  });

}

