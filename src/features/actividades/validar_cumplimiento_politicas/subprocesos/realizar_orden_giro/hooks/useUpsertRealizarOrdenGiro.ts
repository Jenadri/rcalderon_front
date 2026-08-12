
import { useMutation } from "@tanstack/react-query";
import type { ApiResponse } from "@/core/api/models/ApiResponse";
import type { GuardarRealizarOrdenGiroRequest } from "../models/realizar_orden_giro";
import { realizarOrdenGiroService } from "../api/realizarOrdenGiroService";

export function useUpsertRealizarOrdenGiro() {
  return useMutation<
    ApiResponse<unknown>,
    unknown,
    GuardarRealizarOrdenGiroRequest
  >({
    mutationFn: (payload) => realizarOrdenGiroService.save(payload),
  });
}


