
import { useMutation } from "@tanstack/react-query";
import { validarSegurosBbvaService } from "../api/validarSegurosBbvaService";

export function useHabilitarActividadValidarSegurosBbva() {
  return useMutation({
    mutationFn: (id_expediente: number) =>
      validarSegurosBbvaService.habilitarActividad(id_expediente),
  });
};

