import { useMutation } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { radicacionService } from '../api/radicacionService';

export function useAvanzarRadicacion() {
  return useMutation<ApiResponse<boolean>, unknown, number>({
    mutationFn: (id_expediente) => radicacionService.avanzar(id_expediente),
  });
}
