import { useMutation } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { gestionRemodelacionesService } from '../api/gestionRemodelacionesService';

/**
 * Avanza el area de Remodelaciones dentro del subproceso de Cumplimiento (BBV-104).
 */
export function useAvanzarGestionRemodelaciones() {
  return useMutation<ApiResponse<unknown>, unknown, number>({
    mutationFn: (id_expediente) => gestionRemodelacionesService.avanzar(id_expediente),
  });
}
