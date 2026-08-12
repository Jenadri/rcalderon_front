
import { useMutation } from "@tanstack/react-query";
import { validarOfertaVinculanteBbvaService } from "../api/validarOfertaVinculanteBbvaService";

export function useAvanzarValidarOfertaVinculanteBbva() {
    return useMutation({
        mutationFn: (
            id_expediente: number
        ) =>
            validarOfertaVinculanteBbvaService.avanzar(
                id_expediente
            ),
    });
}

