
import { useQuery } from "@tanstack/react-query";
import { validarOfertaVinculanteBbvaService } from "../api/validarOfertaVinculanteBbvaService";

export function useValidarOfertaVinculanteBbva(
    id_expediente: number,
) {
    return useQuery({
        queryKey: [
            "validar-oferta-vinculante",
            id_expediente,
        ],
        queryFn: () =>
            validarOfertaVinculanteBbvaService.getByExpediente(
                id_expediente
            ),
        enabled: !!id_expediente,
    });

}

