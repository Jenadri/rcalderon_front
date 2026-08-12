
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { RealizarCausacionData } from '../models/realizar_causacion';
import { realizarCausacionService } from '../api/realizarCausacionService';
import { realizarCausacionQueryKeys } from './useRealizarCausacion';

export function useUpsertRealizarCausacion() {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<RealizarCausacionData>,
    Error,
    RealizarCausacionData
  >({
    mutationFn: (payload) => realizarCausacionService.save(payload),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({
        queryKey: realizarCausacionQueryKeys.actividad(variables.id_expediente),
      });
    },
  });
}


