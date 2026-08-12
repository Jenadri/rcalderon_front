import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { GestionRemodelacionesDatosGenerales } from '../models/gestionRemodelacionesDatosGenerales';
import { gestionRemodelacionesService } from '../api/gestionRemodelacionesService';

export function useGuardarDatosGeneralesGestionRemodelaciones() {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<GestionRemodelacionesDatosGenerales>,
    unknown,
    GestionRemodelacionesDatosGenerales
  >({
    mutationFn: (payload) =>
      gestionRemodelacionesService.guardarDatosGenerales(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['gestion_remodelaciones_datos_generales', variables.id_expediente],
      });
    },
  });
}
