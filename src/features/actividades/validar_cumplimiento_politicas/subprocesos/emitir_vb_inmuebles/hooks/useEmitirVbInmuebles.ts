
import { useQuery } from "@tanstack/react-query";
import { emitirVbInmueblesService } from "../api/emitirVbInmueblesService";

export function useEmitirVbInmuebles(id_expediente: number) {
  return useQuery({
    queryKey: ["emitirVbInmuebles", id_expediente],
    queryFn: () => emitirVbInmueblesService.getByExpediente(id_expediente),
    enabled: id_expediente > 0,
    retry: false,
  });
}


