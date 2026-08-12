
import { useMutation } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { elaborarEettService } from '../api/elaborarEettService';

export function useAvanzarElaborarEett() {
  return useMutation<ApiResponse<unknown>, unknown, number>({
    mutationFn: (id_expediente) => elaborarEettService.avanzar(id_expediente),
  });
}

