
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ElaboracionEett } from '../models/elaborar_eett';
import { elaborarEettService } from '../api/elaborarEettService';

export function useUpsertElaborarEett() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<ElaboracionEett>, unknown, ElaboracionEett>({
    mutationFn: (payload) => elaborarEettService.guardar(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['elaborar_eett', variables.id_expediente],
      });
    },
  });
}

