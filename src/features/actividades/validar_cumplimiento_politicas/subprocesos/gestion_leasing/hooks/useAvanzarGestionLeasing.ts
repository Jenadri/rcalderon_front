
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { gestionLeasingService } from '../api/gestionLeasingService';

export function useAvanzarGestionLeasing() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<unknown>, unknown, number>({
    mutationFn: (id_expediente) => gestionLeasingService.avanzar(id_expediente),
    onSuccess: async (_, id_expediente) => {
      await queryClient.invalidateQueries({ queryKey: ['gestion_leasing', id_expediente] });
      await queryClient.invalidateQueries({
        queryKey: ['gestion_leasing', 'estado_actividad', id_expediente],
      });
    },
  });
}


