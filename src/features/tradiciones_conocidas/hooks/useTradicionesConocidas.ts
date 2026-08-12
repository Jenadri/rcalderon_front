import { useQuery } from '@tanstack/react-query';
import { tradicionesConocidasService } from '../api/tradiciones_conocidas_service';

export const useTradicionesConocidas = () => {
  const query = useQuery({
    queryKey: ['tradiciones-conocidas'],
    queryFn: tradicionesConocidasService.getAll,
  });

  return {
    tradiciones: query.data?.detail ?? [],
    loading: query.isLoading,
    reloadTradiciones: query.refetch,
  };
};
