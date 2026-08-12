import { useQuery } from "@tanstack/react-query";

import { voboConstructorService } from "../api/voboConstructorService";


export function useVoboConstructor(
    id_expediente: number,
) {
    return useQuery({
        queryKey: [
            "vobo-constructor",
            id_expediente,
        ],

        queryFn: () =>
            voboConstructorService.getByExpediente(
                id_expediente
            ),

        enabled: !!id_expediente,
    });
}