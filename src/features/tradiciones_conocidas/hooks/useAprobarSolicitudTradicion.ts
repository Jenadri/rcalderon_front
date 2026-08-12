import { useMutation } from '@tanstack/react-query';
import { solicitudesTradicionConocidaService } from '../api/tradiciones_conocidas_service';

export const useAprobarSolicitudTradicion = () => {
  const mutation = useMutation({
    mutationFn: (idSolicitudTradicion: number) => solicitudesTradicionConocidaService.aprobar(idSolicitudTradicion),
  });

  return {
    aprobarSolicitud: mutation.mutateAsync,
    loading: mutation.isPending,
  };
};
