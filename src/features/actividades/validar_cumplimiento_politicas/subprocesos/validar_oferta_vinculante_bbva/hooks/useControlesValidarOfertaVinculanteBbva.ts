
import { useQuery } from "@tanstack/react-query";
import { validarOfertaVinculanteBbvaService } from "../api/validarOfertaVinculanteBbvaService";

export function useControlesValidarOfertaVinculanteBbva(
    id_expediente: number,
) {
    return useQuery({
        queryKey: [
            "validar-oferta-vinculante-controles",
            id_expediente,
        ],
        queryFn: () =>
            validarOfertaVinculanteBbvaService.getControles(
                id_expediente
            ),
        enabled: !!id_expediente,
    });

}

