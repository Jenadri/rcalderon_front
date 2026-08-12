import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ApiResponse } from "@/core/api/models/ApiResponse";
import { cambioCondicionesService } from "../api/cambioCondicionesService";

export function useResolverCreditoNuevo() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<unknown>, Error, number>({
    mutationFn: (idFolioNuevo) =>
      cambioCondicionesService.resolverCreditoNuevo(idFolioNuevo),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cambio_condiciones_dashboard"] });
    },
  });
}
