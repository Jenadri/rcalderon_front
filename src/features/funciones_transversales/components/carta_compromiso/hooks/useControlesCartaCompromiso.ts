import { useQuery } from "@tanstack/react-query";
import { cartaCompromisoService } from "../api/cartaCompromisoService";

export function useControlesCartaCompromiso(id_expediente: number) {
  return useQuery({
    queryKey: ["controlesCartaCompromiso", id_expediente],
    queryFn: () =>
      cartaCompromisoService.getControles(id_expediente),
    enabled: id_expediente > 0,
  });
}