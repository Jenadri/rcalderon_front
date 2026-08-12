import { useQuery } from '@tanstack/react-query';
import { gestionLeasingService } from '../api/gestionLeasingService';

export function useControlesGestionLeasing(id_expediente: number) {
  return useQuery({
    queryKey: ['gestion-leasing-controles-cumplimiento', id_expediente],
    queryFn: () => gestionLeasingService.getControles(id_expediente),
    enabled: id_expediente > 0,
  });
}
