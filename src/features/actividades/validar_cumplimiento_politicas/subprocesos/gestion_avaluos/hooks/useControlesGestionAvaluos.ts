
import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ControlesGestionAvaluos } from '../models/gestionAvaluos';
import { gestionAvaluosService } from '../api/gestionAvaluosService';

export function useControlesGestionAvaluos(id_expediente: number) {
  return useQuery<ApiResponse<ControlesGestionAvaluos>>({
    queryKey: ['gestion_avaluos_controles', id_expediente],
    queryFn: () => gestionAvaluosService.getControles(id_expediente),
    enabled: id_expediente > 0,
  });
}

