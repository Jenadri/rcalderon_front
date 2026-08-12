import { useQuery } from "@tanstack/react-query";
import { gestionarControlGarantiasBbvaService } from "../api/gestionarControlGarantiasBbvaService";

export function useGestionarControlGarantiasBbva(
    id_expediente: number,
) {
    return useQuery({
        queryKey: [
            "gestionar-control-garantias",
            id_expediente,
        ],
        queryFn: () =>
            gestionarControlGarantiasBbvaService.getByExpediente(
                id_expediente
            ),
        enabled: !!id_expediente,
    });

}