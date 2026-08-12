import { useQuery } from "@tanstack/react-query";
import { cartaCompromisoService } from "../api/cartaCompromisoService";

export function useCartaCompromisoHistorico(id_expediente: number) {
  return useQuery({
    queryKey: ["cartaCompromiso", id_expediente],
    queryFn: () =>
      cartaCompromisoService.getHistoricoByExpediente(id_expediente),
    enabled: id_expediente > 0,
  });
}