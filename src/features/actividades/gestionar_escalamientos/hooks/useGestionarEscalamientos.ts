import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { GestionarEscalamientos } from '../models/gestionar_escalamientos';
import { gestionarEscalamientosService } from '../api/gestionarEscalamientosService';

export function useGestionarEscalamientos(id_expediente: number) {
  return useQuery<ApiResponse<GestionarEscalamientos>>({
    queryKey: ['gestionar_escalamientos', id_expediente],
    queryFn: () => gestionarEscalamientosService.getByExpediente(id_expediente),
    enabled: id_expediente > 0,
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });
}
