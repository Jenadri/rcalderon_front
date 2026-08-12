
import { useMutation } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { reservarCoberturaService } from '../api/reservarCoberturaService';

export function useAvanzarReservarCobertura() {
  return useMutation<ApiResponse<unknown>, unknown, number>({
    mutationFn: (id_expediente) => reservarCoberturaService.avanzar(id_expediente),
  });
}


