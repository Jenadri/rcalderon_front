
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ReservarCoberturaBeneficiario } from '../models/beneficiario';
import { reservarCoberturaService } from '../api/reservarCoberturaService';

interface GuardarBeneficiarioRequest {
  id_expediente: number;
  data: ReservarCoberturaBeneficiario;
}

export function useGuardarBeneficiario() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<ReservarCoberturaBeneficiario>, unknown, GuardarBeneficiarioRequest>({
    mutationFn: ({ id_expediente, data }) =>
      reservarCoberturaService.guardarBeneficiario(id_expediente, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['reservar_cobertura_beneficiarios', variables.id_expediente],
      });
    },
  });
}


