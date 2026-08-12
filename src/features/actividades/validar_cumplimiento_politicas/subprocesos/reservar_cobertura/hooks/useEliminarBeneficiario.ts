
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { reservarCoberturaService } from '../api/reservarCoberturaService';

interface EliminarBeneficiarioRequest {
  id_expediente: number;
  id_beneficiario: number;
}

export function useEliminarBeneficiario() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<unknown>, unknown, EliminarBeneficiarioRequest>({
    mutationFn: ({ id_expediente, id_beneficiario }) =>
      reservarCoberturaService.eliminarBeneficiario(id_expediente, id_beneficiario),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['reservar_cobertura_beneficiarios', variables.id_expediente],
      });
    },
  });
}


