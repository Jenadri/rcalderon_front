import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { gestionEettService } from '../api/gestionEettService';

export function useAvanzarGestionEett() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<unknown>, unknown, number>({
    mutationFn: (id_expediente) => gestionEettService.avanzar(id_expediente),
    onSuccess: async (_, id_expediente) => {
      await queryClient.invalidateQueries({
        queryKey: ['gestion_eett_datos_generales', id_expediente],
      });
      await queryClient.invalidateQueries({
        queryKey: ['gestion_eett', 'estado_actividad', id_expediente],
      });
    },
  });
}
