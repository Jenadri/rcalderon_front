import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type {
  DevolucionVbComercialCumplimientoData,
} from '../models/devolucion_vb_comercial_cumplimiento';
import { devolucionVbComercialCumplimientoService } from '../api/devolucionVbComercialCumplimientoService';
import { devolucionVbComercialCumplimientoQueryKeys } from './useDevolucionVbComercialCumplimiento';

export function useUpsertDevolucionVbComercialCumplimiento() {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<DevolucionVbComercialCumplimientoData>,
    Error,
    DevolucionVbComercialCumplimientoData
  >({
    mutationFn: (payload) => devolucionVbComercialCumplimientoService.save(payload),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({
        queryKey: devolucionVbComercialCumplimientoQueryKeys.actividad(
          variables.id_expediente,
        ),
      });
    },
  });
}
