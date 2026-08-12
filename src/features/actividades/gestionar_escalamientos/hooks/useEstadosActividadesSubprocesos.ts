import { useQuery } from '@tanstack/react-query';

import { gestionarEscalamientosService } from '../api/gestionarEscalamientosService';

export function useEstadosActividadesSubprocesos(idExpediente: number) {
  return useQuery({
    queryKey: [
      'gestionar-escalamientos',
      'estado-actividades-subprocesos',
      idExpediente,
    ],
    queryFn: () =>
      gestionarEscalamientosService.getEstadosActividades(idExpediente),
    enabled: idExpediente > 0,
    staleTime: 0,
    refetchOnMount: 'always',
  });
}
