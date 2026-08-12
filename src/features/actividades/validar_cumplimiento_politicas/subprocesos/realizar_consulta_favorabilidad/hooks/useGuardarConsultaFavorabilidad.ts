
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ConsultaFavorabilidad } from '../models/consultaFavorabilidad';
import { consultaFavorabilidadService } from '../api/consultaFavorabilidadService';

export function useGuardarConsultaFavorabilidad() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<ConsultaFavorabilidad>, unknown, ConsultaFavorabilidad>({
    mutationFn: (payload) => consultaFavorabilidadService.guardar(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['consulta_favorabilidad', variables.id_expediente],
      });
      queryClient.invalidateQueries({
        queryKey: ['consulta_favorabilidad_historial', variables.id_expediente],
      });
    },
  });
}


