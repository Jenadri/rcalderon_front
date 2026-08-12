import { useMutation } from "@tanstack/react-query";
import { gestionarControlGarantiasBbvaService } from "../api/gestionarControlGarantiasBbvaService";
import type { GestionarControlGarantiasBbva } from "../models/gestionar_control_garantias_bbva";


export function useGuardarGestionarControlGarantiasBbva() {
  return useMutation({
    mutationFn: (
      payload: GestionarControlGarantiasBbva
    ) =>
      gestionarControlGarantiasBbvaService.save(
        payload
      ),
  });

}