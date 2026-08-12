
import { useMutation } from "@tanstack/react-query";
import type { ApiResponse } from "@/core/api/models/ApiResponse";
import type {
  EmitirVbInmueblesFormulario,
  GuardarEmitirVbInmueblesRequest,
} from "../models/emitir_vb_inmuebles";
import { emitirVbInmueblesService } from "../api/emitirVbInmueblesService";

export function useUpsertEmitirVbInmuebles() {
  return useMutation<
    ApiResponse<EmitirVbInmueblesFormulario>,
    unknown,
    GuardarEmitirVbInmueblesRequest
  >({
    mutationFn: (payload) => emitirVbInmueblesService.save(payload),
  });
}


