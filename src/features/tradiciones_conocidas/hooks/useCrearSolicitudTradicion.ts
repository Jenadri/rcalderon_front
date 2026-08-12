import { useMutation } from '@tanstack/react-query';
import { solicitudesTradicionConocidaService } from '../api/tradiciones_conocidas_service';
import type { SolicitudTradicionFormValues } from '../models/TradicionesConocidasDTO';

export const useCrearSolicitudTradicion = () => {
  const mutation = useMutation({
    mutationFn: (payload: SolicitudTradicionFormValues) => solicitudesTradicionConocidaService.solicitar(payload),
  });

  return {
    crearSolicitud: mutation.mutateAsync,
    loading: mutation.isPending,
  };
};
