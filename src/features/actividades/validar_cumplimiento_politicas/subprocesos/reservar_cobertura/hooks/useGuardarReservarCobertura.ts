
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ReservarCobertura } from '../models/reservarCobertura';
import { reservarCoberturaService } from '../api/reservarCoberturaService';

export function useGuardarReservarCobertura() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<ReservarCobertura>, unknown, ReservarCobertura>({
    mutationFn: (payload) => reservarCoberturaService.guardar(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['reservar_cobertura', variables.id_expediente],
      });
    },
  });
}


