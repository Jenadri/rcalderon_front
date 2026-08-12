
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { GestionAvaluos } from '../models/gestionAvaluos';
import { gestionAvaluosService } from '../api/gestionAvaluosService';

export function useGuardarGestionAvaluos() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<GestionAvaluos>, unknown, GestionAvaluos>({
    mutationFn: (payload) => gestionAvaluosService.guardar(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['gestion_avaluos', variables.id_expediente],
      });
    },
  });
}

