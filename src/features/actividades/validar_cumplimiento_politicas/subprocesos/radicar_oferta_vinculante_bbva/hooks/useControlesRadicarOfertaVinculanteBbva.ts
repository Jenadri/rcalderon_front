
import { useQuery } from "@tanstack/react-query";
import { radicarOfertaVinculanteBbvaService } from "../api/radicarOfertaVinculanteBbvaService";

export function useControlesRadicarOfertaVinculanteBbva() {
  return useQuery({
    queryKey: ["radicar-oferta-vinculante-controles"],
    queryFn: () => radicarOfertaVinculanteBbvaService.getControles(),
  });
}

