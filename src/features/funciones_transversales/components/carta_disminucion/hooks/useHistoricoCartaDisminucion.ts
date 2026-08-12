import { useQuery } from '@tanstack/react-query';
import { cartaDisminucionService } from '../api/cartaDisminucionService';

export function useHistoricoCartaDisminucion(idExpediente: number) {
  return useQuery({
    queryKey: ['carta-disminucion-historico', idExpediente],
    queryFn: () => cartaDisminucionService.getHistorico(idExpediente),
    enabled: idExpediente > 0,
  });
}
