import { useQuery } from '@tanstack/react-query';

import { validarCumplimientoPoliticasService } from '../api/validarCumplimientoPoliticasService';

/**
 * Consulta el estado de las actividades internas de subproceso originadas en
 * Cumplimiento. El backend excluye las instancias cuyo nodo SubFlow padre no
 * pertenece a `WP_BBVA_CUMPLIMIENTO`, por lo que los escalamientos de BBV-57 no
 * habilitan acciones en los paneles de BBV-104.
 */
export function useEstadosActividadesSubprocesos(idExpediente: number) {
  return useQuery({
    queryKey: [
      'validar-cumplimiento-politicas',
      'estado-actividades-subprocesos',
      idExpediente,
    ],
    queryFn: () =>
      validarCumplimientoPoliticasService.getEstadosActividades(idExpediente),
    enabled: idExpediente > 0,
    staleTime: 0,
    refetchOnMount: 'always',
  });
}
