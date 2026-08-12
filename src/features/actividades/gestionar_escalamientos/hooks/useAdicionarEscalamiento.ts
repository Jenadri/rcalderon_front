import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { AdicionarEscalamientoRequest, EscalamientoArea } from '../models/gestionar_escalamientos';
import { gestionarEscalamientosService } from '../api/gestionarEscalamientosService';
import { invalidateWorkflowActivityQueries } from '../utils/invalidateWorkflowActivityQueries';

type Variables = { id_expediente: number; payload: AdicionarEscalamientoRequest };

export function useAdicionarEscalamiento() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<EscalamientoArea>, unknown, Variables>({
    mutationFn: ({ id_expediente, payload }) =>
      gestionarEscalamientosService.adicionarEscalamiento(id_expediente, payload),
    onSuccess: async (response, variables) => {
      if (!response.status) return;

      await invalidateWorkflowActivityQueries(
        queryClient,
        variables.id_expediente,
      );
    },
  });
}
