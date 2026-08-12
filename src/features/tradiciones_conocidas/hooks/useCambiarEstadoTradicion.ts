import { useMutation } from '@tanstack/react-query';
import { tradicionesConocidasService } from '../api/tradiciones_conocidas_service';

interface CambiarEstadoParams {
  id: number;
  nuevoEstado: 'Activo' | 'Inactivo';
}

export const useCambiarEstadoTradicion = () => {
  const mutation = useMutation({
    mutationFn: ({ id, nuevoEstado }: CambiarEstadoParams) =>
      tradicionesConocidasService.cambiarEstado(id, nuevoEstado),
  });

  return {
    cambiarEstado: mutation.mutateAsync,
    loading: mutation.isPending,
  };
};
