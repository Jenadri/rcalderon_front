
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { DatosGeneralesSeguros } from '../models/gestionSeguros';
import { gestionSegurosService } from '../api/gestionSegurosService';

export function useGuardarDatosGeneralesGestionSeguros() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<DatosGeneralesSeguros>, unknown, DatosGeneralesSeguros>({
    mutationFn: (payload) => gestionSegurosService.guardar(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['gestion_seguros_datos_generales', variables.id_expediente],
      });
    },
  });
}


