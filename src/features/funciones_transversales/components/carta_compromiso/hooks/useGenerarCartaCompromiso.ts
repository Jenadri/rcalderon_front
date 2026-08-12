import { useMutation } from "@tanstack/react-query";
import type { ApiResponse } from "@/core/api/models/ApiResponse";

import type {
  CartaCompromiso,
  GenerarCartaCompromiso,
} from "../models/carta_compromiso";

import { cartaCompromisoService } from "../api/cartaCompromisoService";

export function useGenerarCartaCompromiso() {
  return useMutation<
    ApiResponse<CartaCompromiso>,
    unknown,
    {
      id_expediente: number;
      data: GenerarCartaCompromiso;
    }
  >({
    mutationFn: ({ id_expediente, data }) =>
      cartaCompromisoService.generar(id_expediente, data),
  });
}