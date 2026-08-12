import { useQuery } from '@tanstack/react-query';
import { gestionLeasingService } from '../api/gestionLeasingService';

export function useProveedoresLeasing(id_expediente: number) {
  return useQuery({
    queryKey: ['proveedores-leasing-cumplimiento', id_expediente],
    queryFn: () => gestionLeasingService.getProveedores(id_expediente),
    enabled: id_expediente > 0,
  });
}
