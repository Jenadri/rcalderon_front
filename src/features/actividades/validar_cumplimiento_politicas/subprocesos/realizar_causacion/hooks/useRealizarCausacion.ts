
import { useQuery } from '@tanstack/react-query';
import { realizarCausacionService } from '../api/realizarCausacionService';

export const realizarCausacionQueryKeys = {
  actividad: (id_expediente: number) =>
    ['realizar-causacion', id_expediente] as const,
  controles: (id_expediente: number) =>
    ['realizar-causacion-controles', id_expediente] as const,
};

export function useRealizarCausacion(id_expediente: number) {
  return useQuery({
    queryKey: realizarCausacionQueryKeys.actividad(id_expediente),
    queryFn: () =>
      realizarCausacionService.getByExpediente(id_expediente),
    enabled: id_expediente > 0,
  });
}


