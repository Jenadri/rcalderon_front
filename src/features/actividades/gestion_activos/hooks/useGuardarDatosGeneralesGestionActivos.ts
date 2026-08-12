import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { GestionActivosDatosGenerales } from '../models/gestionActivosDatosGenerales';
import { gestionActivosService } from '../api/gestionActivosService';

export function useGuardarDatosGeneralesGestionActivos() {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<GestionActivosDatosGenerales>,
    unknown,
    GestionActivosDatosGenerales
  >({
    mutationFn: (payload) => gestionActivosService.guardarDatosGenerales(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['gestion_activos_datos_generales', variables.id_expediente],
      });
    },
  });
}
