import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { Radicacion } from '../models/radicacion';
import { radicacionService } from '../api/radicacionService';

export interface UpsertRadicacionVariables {
  payload: Radicacion;
  idempotencyKey?: string;
}

export function useUpsertRadicacion() {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<Radicacion>,
    unknown,
    UpsertRadicacionVariables
  >({
    mutationFn: ({ payload, idempotencyKey }) =>
      radicacionService.save(payload, idempotencyKey),
    onSuccess: (_, { payload }) => {
      queryClient.invalidateQueries({
        queryKey: ['radicacion', payload.id_expediente],
      });
    },
  });
}
