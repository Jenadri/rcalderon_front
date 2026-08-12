import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { gestionarEscalamientosService } from
  '../api/gestionarEscalamientosService';
import { invalidateWorkflowActivityQueries } from
  '../utils/invalidateWorkflowActivityQueries';

export function useIniciarEscalamientosGestionarEscalamientos() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<unknown[]>, unknown, number>({
    mutationFn: (idExpediente) =>
      gestionarEscalamientosService.iniciarEscalamientos(idExpediente),
    onSuccess: async (response, idExpediente) => {
      if (!response.status) return;

      await invalidateWorkflowActivityQueries(
        queryClient,
        idExpediente,
      );
    },
  });
}
