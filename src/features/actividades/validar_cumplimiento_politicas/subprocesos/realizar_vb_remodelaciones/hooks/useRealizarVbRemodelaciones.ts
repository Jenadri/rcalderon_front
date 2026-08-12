
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ControlesRealizarVbRemodelaciones } from '../models/catalogo';
import type { RealizarVbRemodelaciones } from '../models/realizar_vb_remodelaciones';
import { realizarVbRemodelacionesService } from '../api/realizarVbRemodelacionesService';

export function useRealizarVbRemodelaciones(idExpediente: number) {
  return useQuery({
    queryKey: ['realizar-vb-remodelaciones', idExpediente],
    queryFn: () => realizarVbRemodelacionesService.getByExpediente(idExpediente),
    enabled: idExpediente > 0,
  });
}

export function useControlesRealizarVbRemodelaciones() {
  return useQuery<ApiResponse<ControlesRealizarVbRemodelaciones>>({
    queryKey: ['realizar-vb-remodelaciones-controles'],
    queryFn: () => realizarVbRemodelacionesService.getControles(),
  });
}

export function useUpsertRealizarVbRemodelaciones() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RealizarVbRemodelaciones) =>
      realizarVbRemodelacionesService.guardar(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['realizar-vb-remodelaciones', variables.id_expediente],
      });
    },
  });
}

export function useAvanzarRealizarVbRemodelaciones() {
  return useMutation({
    mutationFn: (idExpediente: number) =>
      realizarVbRemodelacionesService.avanzar(idExpediente),
  });
}


