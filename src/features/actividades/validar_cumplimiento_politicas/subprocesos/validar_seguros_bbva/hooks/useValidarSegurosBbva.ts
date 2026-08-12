
import { useQuery } from "@tanstack/react-query";
import { validarSegurosBbvaService } from "../api/validarSegurosBbvaService";

export function useValidarSegurosBbva(
    id_expediente: number,
) {
    return useQuery({
        queryKey: [
            "validar-seguros",
            id_expediente,
        ],
        queryFn: () =>
            validarSegurosBbvaService.getByExpediente(
                id_expediente
            ),
        enabled: !!id_expediente,
    });

}

