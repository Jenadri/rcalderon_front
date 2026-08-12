import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { EnviarCustodio } from '../models/enviar_custodio';
import { enviarCustodioService } from '../api/enviarCustodioService';

export function useEnviarCustodio(id_expediente: number) {
  return useQuery<ApiResponse<EnviarCustodio | null>>({
    queryKey: ['enviar_custodio', id_expediente],
    queryFn: () => enviarCustodioService.getByExpediente(id_expediente),
    enabled: !!id_expediente,
  });
}
