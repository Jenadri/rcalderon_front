import { useQuery } from '@tanstack/react-query';
import { voboConstructorService } from '../api/voboConstructorService';

export function useControlesVoboConstructor(id_expediente: number) {
  return useQuery({
    queryKey: ['controlesValidarIntegracion', id_expediente],
    queryFn: () => voboConstructorService.getControles(id_expediente),
    enabled: id_expediente > 0,
  });
}