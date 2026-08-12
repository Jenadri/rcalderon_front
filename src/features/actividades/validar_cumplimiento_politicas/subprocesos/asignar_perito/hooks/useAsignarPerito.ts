
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { AsignarPerito } from '../models/AsignarPerito';
import { asignarPeritoService } from '../api/asignarPeritoService';

export function useAsignarPerito(id_expediente: number) {
  return useQuery<ApiResponse<AsignarPerito>>({
    queryKey: ['asignar_perito', id_expediente],
    queryFn: () => asignarPeritoService.getByExpediente(id_expediente),
    enabled: id_expediente > 0,
  });
}

export function useGuardarAsignarPerito() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<AsignarPerito>, unknown, AsignarPerito>({
    mutationFn: (payload) => asignarPeritoService.guardar(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['asignar_perito', variables.id_expediente],
      });
    },
  });
}

export function useAvanzarAsignarPerito() {
  return useMutation<ApiResponse<unknown>, unknown, number>({
    mutationFn: (id_expediente) => asignarPeritoService.avanzar(id_expediente),
  });
}


