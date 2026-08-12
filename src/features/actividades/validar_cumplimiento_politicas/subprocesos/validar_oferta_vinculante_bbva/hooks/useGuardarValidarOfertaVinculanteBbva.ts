
import { useMutation } from "@tanstack/react-query";
import { validarOfertaVinculanteBbvaService } from "../api/validarOfertaVinculanteBbvaService";
import type { ValidarOfertaVinculanteBbva } from "../models/validar_oferta_vinculante_bbva";

export function useGuardarValidarOfertaVinculanteBbva() {
    return useMutation({
        mutationFn: (
            model: ValidarOfertaVinculanteBbva
        ) =>
            validarOfertaVinculanteBbvaService.save(
                model
            ),
    });
}

