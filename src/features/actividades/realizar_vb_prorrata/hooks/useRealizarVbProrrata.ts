import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { realizarVbProrrataService } from '../api/realizarVbProrrataService';
import type { RealizarVbProrrata } from '../models/realizar_vb_prorrata';

const queryKey = 'realizar-vb-prorrata';

export function useRealizarVbProrrata(idExpediente: number) {
  return useQuery({
    queryKey: [queryKey, idExpediente],
    queryFn: () => realizarVbProrrataService.getByExpediente(idExpediente),
    enabled: idExpediente > 0,
  });
}

export function useControlesRealizarVbProrrata() {
  return useQuery({
    queryKey: [`${queryKey}-controles`],
    queryFn: () => realizarVbProrrataService.getControles(),
  });
}

export function useGuardarRealizarVbProrrata() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RealizarVbProrrata) =>
      realizarVbProrrataService.guardar(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [queryKey, variables.id_expediente],
      });
    },
  });
}

export function useAvanzarRealizarVbProrrata() {
  return useMutation({
    mutationFn: (idExpediente: number) =>
      realizarVbProrrataService.avanzar(idExpediente),
  });
}

