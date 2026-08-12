import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ValidarInformacionBBVA } from '../models/validar_informacion';
import { validarInformacionService } from '../api/validarInformacionService';

export function useUpsertValidarInformacion() {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<ValidarInformacionBBVA>,
    Error,
    ValidarInformacionBBVA
  >({
    mutationFn: (payload) => {
      return validarInformacionService.guardar(payload);
    },
    onSuccess: (response, variables) => {
      if (response.status) {
        queryClient.invalidateQueries({
          queryKey: ['expediente_digital', 'documentos', variables.id_expediente],
        });
      }
    },
  });
}
