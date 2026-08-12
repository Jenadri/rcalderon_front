import { useMutation } from '@tanstack/react-query';
import { tradicionesConocidasService } from '../api/tradiciones_conocidas_service';
import type { TradicionConocida } from '../models/TradicionesConocidasDTO';

export const useActualizarTradicionConocida = () => {
  const mutation = useMutation({
    mutationFn: (payload: TradicionConocida) => tradicionesConocidasService.update(payload),
  });

  return {
    actualizarTradicion: mutation.mutateAsync,
    loading: mutation.isPending,
  };
};
