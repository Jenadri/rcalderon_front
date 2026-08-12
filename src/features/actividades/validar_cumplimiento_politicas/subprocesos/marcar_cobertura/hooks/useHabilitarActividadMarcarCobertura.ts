
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { MarcarCobertura } from '../models/marcarCobertura';
import { marcarCoberturaService } from '../api/marcarCoberturaService';

export function useHabilitarActividadMarcarCobertura() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<MarcarCobertura>, unknown, number>({
    mutationFn: (id_expediente) => marcarCoberturaService.habilitarActividad(id_expediente),
    onSuccess: (_, id_expediente) => {
      queryClient.invalidateQueries({ queryKey: ['marcar_cobertura', id_expediente] });
    },
  });
}


