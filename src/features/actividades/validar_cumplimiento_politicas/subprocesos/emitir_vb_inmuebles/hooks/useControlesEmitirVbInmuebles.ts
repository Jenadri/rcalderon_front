
import { useQuery } from "@tanstack/react-query";
import { emitirVbInmueblesService } from "../api/emitirVbInmueblesService";

export function useControlesEmitirVbInmuebles() {
  return useQuery({
    queryKey: ["controlesEmitirVbInmuebles"],
    queryFn: () => emitirVbInmueblesService.getControles(),
    retry: false,
  });
}


