import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { gestionRemodelacionesService } from '../api/gestionRemodelacionesService';

export function useAvanzarDatosGeneralesGestionRemodelaciones() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<unknown>, unknown, number>({
    mutationFn: (id_expediente) =>
      gestionRemodelacionesService.avanzarDatosGenerales(id_expediente),
    onSuccess: async (_, id_expediente) => {
      await queryClient.invalidateQueries({
        queryKey: ['gestion_remodelaciones', 'estado_datos_generales', id_expediente],
      });
      await queryClient.invalidateQueries({
        queryKey: ['gestion_remodelaciones_datos_generales', id_expediente],
      });
    },
  });
}
