import { useQuery } from '@tanstack/react-query';
import { gestionarEscalamientosService } from
  '../api/gestionarEscalamientosService';

export function useSeguimientoSubprocesos(idExpediente: number) {
  return useQuery({
    queryKey: [
      'gestionar-escalamientos',
      'seguimiento-subprocesos',
      idExpediente,
    ],
    queryFn: () =>
      gestionarEscalamientosService.getSeguimientoSubprocesos(
        idExpediente,
      ),
    enabled: idExpediente > 0,
  });
}
