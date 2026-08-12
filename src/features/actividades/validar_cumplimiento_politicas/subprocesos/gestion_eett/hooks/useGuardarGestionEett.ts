
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { GestionEett } from '../models/gestionEett';
import { gestionEettService } from '../api/gestionEettService';

export function useGuardarGestionEett() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<GestionEett>, unknown, GestionEett>({
    mutationFn: (payload) => gestionEettService.guardar(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['gestion_eett_datos_generales', variables.id_expediente],
      });
    },
  });
}


