
import { useMutation } from "@tanstack/react-query";
import type { ApiResponse } from "@/core/api/models/ApiResponse";
import { emitirVbInmueblesService } from "../api/emitirVbInmueblesService";

export function useAvanzarEmitirVbInmuebles() {
  return useMutation<ApiResponse<unknown>, unknown, number>({
    mutationFn: (id_expediente) =>
      emitirVbInmueblesService.avanzar(id_expediente),
  });
}


