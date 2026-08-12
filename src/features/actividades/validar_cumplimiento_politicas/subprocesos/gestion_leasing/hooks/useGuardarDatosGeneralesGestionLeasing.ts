
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { DatosGeneralesLeasing } from '../models/gestionLeasing';
import { gestionLeasingService } from '../api/gestionLeasingService';

export function useGuardarDatosGeneralesGestionLeasing() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<DatosGeneralesLeasing>, unknown, DatosGeneralesLeasing>({
    mutationFn: (payload) => gestionLeasingService.guardar(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['gestion_leasing', variables.id_expediente],
      });
    },
  });
}


