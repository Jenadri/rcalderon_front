
import { useQuery } from '@tanstack/react-query';

import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { gestionLeasingService } from '../api/gestionLeasingService';
import type { GestionLeasingActividadEstado } from '../models/gestionLeasing';

export function useEstadoActividadGestionLeasing(id_expediente: number) {
  return useQuery<ApiResponse<GestionLeasingActividadEstado>>({
    queryKey: ['gestion_leasing', 'estado_actividad', id_expediente],
    queryFn: () => gestionLeasingService.getEstadoActividad(id_expediente),
    enabled: id_expediente > 0,
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });
}


