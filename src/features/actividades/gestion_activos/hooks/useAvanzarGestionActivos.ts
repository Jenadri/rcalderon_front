import { useMutation } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { gestionActivosService } from '../api/gestionActivosService';

export function useAvanzarGestionActivos() {
  return useMutation<ApiResponse<unknown>, unknown, number>({
    mutationFn: (id_expediente) => gestionActivosService.avanzar(id_expediente),
  });
}
