import { useQuery } from '@tanstack/react-query';
import { devolucionVbComercialCumplimientoService } from '../api/devolucionVbComercialCumplimientoService';

export const devolucionVbComercialCumplimientoQueryKeys = {
  actividad: (id_expediente: number) => ['devolucion-vb-comercial-cumplimiento', id_expediente] as const,
  controles: (id_expediente: number) => ['devolucion-vb-comercial-cumplimiento-controles', id_expediente] as const,
};

export function useDevolucionVbComercialCumplimiento(id_expediente: number) {
  return useQuery({
    queryKey: devolucionVbComercialCumplimientoQueryKeys.actividad(id_expediente),
    queryFn: () => devolucionVbComercialCumplimientoService.getByExpediente(id_expediente),
    enabled: id_expediente > 0,
  });
}
