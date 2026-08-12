
import { useQuery } from '@tanstack/react-query';
import { realizarCausacionService } from '../api/realizarCausacionService';
import { realizarCausacionQueryKeys } from './useRealizarCausacion';

export function useControlesRealizarCausacion(id_expediente: number) {
  return useQuery({
    queryKey: realizarCausacionQueryKeys.controles(id_expediente),
    queryFn: () => realizarCausacionService.getControles(id_expediente),
    enabled: id_expediente > 0,
  });
}


