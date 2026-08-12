
import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { GestionAvaluos } from '../models/gestionAvaluos';
import { gestionAvaluosService } from '../api/gestionAvaluosService';

export function useGestionAvaluos(id_expediente: number) {
  return useQuery<ApiResponse<GestionAvaluos>>({
    queryKey: ['gestion_avaluos', id_expediente],
    queryFn: () => gestionAvaluosService.getByExpediente(id_expediente),
    enabled: id_expediente > 0,
  });
}

