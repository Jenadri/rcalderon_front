
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { gestionCoberturaService } from '../api/gestionCoberturaService';

export function useAvanzarGestionCobertura() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<unknown>, unknown, number>({
    mutationFn: (id_expediente) => gestionCoberturaService.avanzar(id_expediente),
    onSuccess: async (_, id_expediente) => {
      await queryClient.invalidateQueries({ queryKey: ['gestion_cobertura', id_expediente] });
      await queryClient.invalidateQueries({
        queryKey: ['gestion_cobertura', 'estado_actividad', id_expediente],
      });
    },
  });
}


