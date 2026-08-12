
import { useQuery } from "@tanstack/react-query";
import { realizarOrdenGiroService } from "../api/realizarOrdenGiroService";

export function useControlesRealizarOrdenGiro() {
  return useQuery({
    queryKey: ["controlesRealizarOrdenGiro"],
    queryFn: () => realizarOrdenGiroService.getControles(),
    retry: false,
  });
}


