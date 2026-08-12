
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { DatosGeneralesCobertura } from '../models/gestionCobertura';
import { gestionCoberturaService } from '../api/gestionCoberturaService';

export function useGuardarDatosGeneralesGestionCobertura() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<DatosGeneralesCobertura>, unknown, DatosGeneralesCobertura>({
    mutationFn: (payload) => gestionCoberturaService.guardar(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['gestion_cobertura_datos_generales', variables.id_expediente],
      });
    },
  });
}


