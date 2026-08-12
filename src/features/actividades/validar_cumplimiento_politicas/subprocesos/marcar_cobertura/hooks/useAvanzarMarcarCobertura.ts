
import { useMutation } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { marcarCoberturaService } from '../api/marcarCoberturaService';

export function useAvanzarMarcarCobertura() {
  return useMutation<ApiResponse<unknown>, unknown, number>({
    mutationFn: (id_expediente) => marcarCoberturaService.avanzar(id_expediente),
  });
}


