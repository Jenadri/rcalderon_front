import { useMutation } from "@tanstack/react-query";

import { voboConstructorService } from "../api/voboConstructorService";


export function useAvanzarVoboConstructor() {

    return useMutation({
        mutationFn: (
            id_expediente: number
        ) =>
            voboConstructorService.avanzar(
                id_expediente
            ),
    });

}