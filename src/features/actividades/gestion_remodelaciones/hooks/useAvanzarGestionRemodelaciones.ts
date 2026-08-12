import { useMutation } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { gestionRemodelacionesService } from '../api/gestionRemodelacionesService';

export function useAvanzarGestionRemodelaciones() {
  return useMutation<ApiResponse<unknown>, unknown, number>({
    mutationFn: (id_expediente) => gestionRemodelacionesService.avanzar(id_expediente),
  });
}
