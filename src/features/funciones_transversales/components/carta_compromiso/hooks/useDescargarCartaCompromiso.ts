import { useMutation } from "@tanstack/react-query";
import { cartaCompromisoService } from "../api/cartaCompromisoService";

export function useDescargarCartaCompromiso() {
  return useMutation({
    mutationFn: ({
      id_expediente,
      id_carta_compromiso,
    }: {
      id_expediente: number;
      id_carta_compromiso: number;
    }) =>
      cartaCompromisoService.descargarPdf(
        id_expediente,
        id_carta_compromiso
      ),
  });
}