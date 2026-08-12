
import { useMutation } from "@tanstack/react-query";
import { radicarOfertaVinculanteBbvaService } from "../api/radicarOfertaVinculanteBbvaService";


export function useAvanzarRadicarOfertaVinculanteBbva() {
  return useMutation({
    mutationFn: (
      id_expediente: number
    ) =>
      radicarOfertaVinculanteBbvaService.avanzar(
        id_expediente
      ),
  });

}

