import { useMutation } from '@tanstack/react-query';
import { solicitudesTradicionConocidaService } from '../api/tradiciones_conocidas_service';

interface NegarSolicitudParams {
  idSolicitudTradicion: number;
  motivoRechazo: string;
}

export const useNegarSolicitudTradicion = () => {
  const mutation = useMutation({
    mutationFn: ({ idSolicitudTradicion, motivoRechazo }: NegarSolicitudParams) =>
      solicitudesTradicionConocidaService.negar(idSolicitudTradicion, motivoRechazo),
  });

  return {
    negarSolicitud: mutation.mutateAsync,
    loading: mutation.isPending,
  };
};
