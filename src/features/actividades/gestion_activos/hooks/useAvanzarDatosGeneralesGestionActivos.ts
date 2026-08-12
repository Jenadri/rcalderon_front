import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { gestionActivosService } from '../api/gestionActivosService';

export function useAvanzarDatosGeneralesGestionActivos() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<unknown>, unknown, number>({
    mutationFn: (id_expediente) =>
      gestionActivosService.avanzarDatosGenerales(id_expediente),
    onSuccess: async (_, id_expediente) => {
      await queryClient.invalidateQueries({
        queryKey: ['gestion_activos', 'estado_datos_generales', id_expediente],
      });
      await queryClient.invalidateQueries({
        queryKey: ['gestion_activos_datos_generales', id_expediente],
      });
    },
  });
}
