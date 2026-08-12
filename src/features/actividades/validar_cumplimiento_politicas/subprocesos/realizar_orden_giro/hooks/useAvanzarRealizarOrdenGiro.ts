
import { useMutation } from "@tanstack/react-query";
import type { ApiResponse } from "@/core/api/models/ApiResponse";
import { realizarOrdenGiroService } from "../api/realizarOrdenGiroService";

export function useAvanzarRealizarOrdenGiro() {
  return useMutation<ApiResponse<unknown>, unknown, number>({
    mutationFn: (id_expediente) => realizarOrdenGiroService.avanzar(id_expediente),
  });
}


