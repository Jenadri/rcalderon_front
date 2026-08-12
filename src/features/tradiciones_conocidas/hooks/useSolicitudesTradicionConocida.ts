import { useQuery } from '@tanstack/react-query';
import { solicitudesTradicionConocidaService } from '../api/tradiciones_conocidas_service';

export const useSolicitudesTradicionConocida = () => {
  const query = useQuery({
    queryKey: ['solicitudes-tradicion-conocida'],
    queryFn: solicitudesTradicionConocidaService.getAll,
  });

  return {
    solicitudes: query.data?.detail ?? [],
    loading: query.isLoading,
    reloadSolicitudes: query.refetch,
  };
};
