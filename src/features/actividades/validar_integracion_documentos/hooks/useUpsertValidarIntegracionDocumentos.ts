import { useMutation } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ValidarIntegracionDocumentosFormulario } from
  '../models/validar_integracion_documentos';
import { validarIntegracionDocumentosService } from
  '../api/validarIntegracionDocumentosService';

export function useUpsertValidarIntegracionDocumentos() {
  return useMutation<
    ApiResponse<ValidarIntegracionDocumentosFormulario>,
    unknown,
    ValidarIntegracionDocumentosFormulario
  >({
    mutationFn: (payload) =>
      validarIntegracionDocumentosService.save(payload),
  });
}
