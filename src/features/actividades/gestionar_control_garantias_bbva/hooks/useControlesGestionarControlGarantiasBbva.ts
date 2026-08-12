import { useQuery } from "@tanstack/react-query";
import { gestionarControlGarantiasBbvaService } from "../api/gestionarControlGarantiasBbvaService";


export function useControlesGestionarControlGarantiasBbva(
  id_expediente: number,
) {
  return useQuery({
    queryKey: [
      "gestionar-control-garantias-controles",
      id_expediente,
    ],
    queryFn: () =>
      gestionarControlGarantiasBbvaService.getControles(
        id_expediente
      ),
    enabled: !!id_expediente,
  });

}