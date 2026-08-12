import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { expedienteDigitalService } from '../api/expedienteDigitalService';
import type { ExpedienteDigital, ValidacionDocumentoPayload } from '../models/ExpedienteDigital';

export function useUpdateEstadoDocumento() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<ExpedienteDigital>, unknown, ValidacionDocumentoPayload>({
    mutationFn: (payload) => {
      return expedienteDigitalService.updateEstadoDocumento(payload);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['expediente_digital', 'archivos', variables.id_expediente],
      });
    },
  });
}
