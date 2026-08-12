import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { EnviarCustodio } from '../models/enviar_custodio';
import { enviarCustodioService } from '../api/enviarCustodioService';

export function useUpsertEnviarCustodio() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<EnviarCustodio>, unknown, EnviarCustodio>({
    mutationFn: (payload) => enviarCustodioService.save(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['enviar_custodio', variables.id_expediente],
      });
    },
  });
}
