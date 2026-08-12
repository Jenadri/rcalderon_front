
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { realizarCausacionService } from '../api/realizarCausacionService';
import type { AvanzarRealizarCausacionResponse } from '../models/realizar_causacion.response';
import { realizarCausacionQueryKeys } from './useRealizarCausacion';

export function useAvanzarRealizarCausacion() {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<AvanzarRealizarCausacionResponse>,
    Error,
    number
  >({
    mutationFn: (id_expediente) =>
      realizarCausacionService.avanzar(id_expediente),
    onSuccess: (_, id_expediente) => {
      void queryClient.invalidateQueries({
        queryKey: realizarCausacionQueryKeys.actividad(id_expediente),
      });
    },
  });
}


