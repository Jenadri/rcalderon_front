import { useQuery } from '@tanstack/react-query';
import { devolucionVbComercialCumplimientoService } from
  '../api/devolucionVbComercialCumplimientoService';

export function useControlesDevolucionVbComercialCumplimiento() {
  return useQuery({
    queryKey: ['devolucion-vb-comercial-cumplimiento-controles'],
    queryFn: () =>
      devolucionVbComercialCumplimientoService.getControles(),
  });
}
