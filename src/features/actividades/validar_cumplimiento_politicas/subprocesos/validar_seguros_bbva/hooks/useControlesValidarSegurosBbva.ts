
import { useQuery } from "@tanstack/react-query";
import { validarSegurosBbvaService } from "../api/validarSegurosBbvaService";


export function useControlesValidarSegurosBbva(
  id_expediente: number,
) {
  return useQuery({
    queryKey: [
      "validar-seguros-controles",
      id_expediente,
    ],
    queryFn: () =>
      validarSegurosBbvaService.getControles(
        id_expediente
      ),
    enabled: !!id_expediente,
  });

}

