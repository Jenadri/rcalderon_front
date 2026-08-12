import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { devolucionVbComercialCumplimientoService } from '../api/devolucionVbComercialCumplimientoService';
import type {
  AvanzarDevolucionVbComercialCumplimientoRequest,
  AvanzarDevolucionVbComercialCumplimientoResponse,
} from '../models/devolucion_vb_comercial_cumplimiento.response';
import { devolucionVbComercialCumplimientoQueryKeys } from './useDevolucionVbComercialCumplimiento';

export function useAvanzarDevolucionVbComercialCumplimiento() {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<AvanzarDevolucionVbComercialCumplimientoResponse>,
    Error,
    AvanzarDevolucionVbComercialCumplimientoRequest
  >({
    mutationFn: ({ id_expediente, confirmar_cierre }) =>
      devolucionVbComercialCumplimientoService.avanzar(
        id_expediente,
        confirmar_cierre,
      ),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({
        queryKey: devolucionVbComercialCumplimientoQueryKeys.actividad(
          variables.id_expediente,
        ),
      });
    },
  });
}
