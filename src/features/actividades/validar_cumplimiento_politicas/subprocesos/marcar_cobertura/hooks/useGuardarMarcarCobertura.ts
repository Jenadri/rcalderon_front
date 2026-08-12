
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { MarcarCobertura } from '../models/marcarCobertura';
import { marcarCoberturaService } from '../api/marcarCoberturaService';

export function useGuardarMarcarCobertura() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<MarcarCobertura>, unknown, MarcarCobertura>({
    mutationFn: (payload) => marcarCoberturaService.guardar(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['marcar_cobertura', variables.id_expediente],
      });
    },
  });
}


