
import { useQuery } from "@tanstack/react-query";
import { realizarOrdenGiroService } from "../api/realizarOrdenGiroService";

export function useRealizarOrdenGiro(id_expediente: number) {
  return useQuery({
    queryKey: ["realizarOrdenGiro", id_expediente],
    queryFn: () =>
      realizarOrdenGiroService.getByExpedienteConEncabezado(id_expediente),
    enabled: id_expediente > 0,
    retry: false,
  });
}


