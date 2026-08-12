import { useMutation } from "@tanstack/react-query";
import { gestionarControlGarantiasBbvaService } from "../api/gestionarControlGarantiasBbvaService";

export function useAvanzarGestionarControlGarantiasBbva() {
  return useMutation({
    mutationFn: (
      id_expediente: number
    ) =>
      gestionarControlGarantiasBbvaService.avanzar(
        id_expediente
      ),
  });

}