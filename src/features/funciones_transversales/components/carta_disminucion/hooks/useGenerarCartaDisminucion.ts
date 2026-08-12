import { useMutation, useQueryClient } from '@tanstack/react-query';
import { cartaDisminucionService } from '../api/cartaDisminucionService';
import type { GenerarCartaDisminucionRequest } from '../api/cartaDisminucionService';

export function useGenerarCartaDisminucion(idExpediente: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: GenerarCartaDisminucionRequest) =>
      cartaDisminucionService.generar(idExpediente, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['carta-disminucion-historico', idExpediente],
      });
      // CA-05: el PDF generado también queda adjunto en Expediente Digital.
      queryClient.invalidateQueries({
        queryKey: ['expediente_digital', 'archivos', idExpediente],
      });
    },
  });
}
