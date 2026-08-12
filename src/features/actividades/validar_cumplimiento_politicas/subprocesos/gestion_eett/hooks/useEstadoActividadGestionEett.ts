
import { useQuery } from '@tanstack/react-query';

import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { gestionEettService } from '../api/gestionEettService';
import type { GestionEettActividadEstado } from '../models/gestionEett';

export function useEstadoActividadGestionEett(id_expediente: number) {
  return useQuery<ApiResponse<GestionEettActividadEstado>>({
    queryKey: ['gestion_eett', 'estado_actividad', id_expediente],
    queryFn: () => gestionEettService.getEstadoActividad(id_expediente),
    enabled: id_expediente > 0,
  });
}


