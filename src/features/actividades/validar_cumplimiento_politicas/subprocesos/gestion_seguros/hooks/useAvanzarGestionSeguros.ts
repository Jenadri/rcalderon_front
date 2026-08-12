
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { gestionSegurosService } from '../api/gestionSegurosService';

export function useAvanzarGestionSeguros() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<unknown>, unknown, number>({
    mutationFn: (id_expediente) => gestionSegurosService.avanzar(id_expediente),
    onSuccess: async (_, id_expediente) => {
      await queryClient.invalidateQueries({ queryKey: ['gestion_seguros', id_expediente] });
      await queryClient.invalidateQueries({
        queryKey: ['gestion_seguros', 'estado_actividad', id_expediente],
      });
    },
  });
}


