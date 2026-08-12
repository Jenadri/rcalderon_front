import { useMutation } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { gestionarEscalamientosService } from '../api/gestionarEscalamientosService';

export function useAvanzarGestionarEscalamientos() {
  return useMutation<ApiResponse<unknown>, unknown, number>({
    mutationFn: (id_expediente) => gestionarEscalamientosService.avanzar(id_expediente),
  });
}
