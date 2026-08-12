
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { gestionAvaluosService } from '../api/gestionAvaluosService';

export function useAvanzarGestionAvaluos() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<unknown>, unknown, number>({
    mutationFn: (id_expediente) => gestionAvaluosService.avanzar(id_expediente),
    onSuccess: async (_, id_expediente) => {
      await queryClient.invalidateQueries({ queryKey: ['gestion_avaluos', id_expediente] });
      await queryClient.invalidateQueries({
        queryKey: ['gestion_avaluos', 'estado_actividad', id_expediente],
      });
    },
  });
}

