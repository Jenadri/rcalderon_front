import { useMutation } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { EnviarCustodioAvanzarResponse } from '../models/enviar_custodio';
import { enviarCustodioService } from '../api/enviarCustodioService';

export function useAvanzarEnviarCustodio() {
  return useMutation<ApiResponse<EnviarCustodioAvanzarResponse>, unknown, number>({
    mutationFn: (id_expediente) => enviarCustodioService.avanzar(id_expediente),
  });
}
