
import { useQuery } from "@tanstack/react-query";
import { radicarOfertaVinculanteBbvaService } from "../api/radicarOfertaVinculanteBbvaService";


export function useRadicarOfertaVinculanteBbva(
  id_expediente: number,
) {
  return useQuery({
    queryKey: [
      "radicar-oferta-vinculante",
      id_expediente,
    ],
    queryFn: () =>
      radicarOfertaVinculanteBbvaService.getByExpediente(
        id_expediente
      ),
    enabled: !!id_expediente,
  });
}

