
import { useQuery } from '@tanstack/react-query';

import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { gestionAvaluosService } from '../api/gestionAvaluosService';
import type { GestionAvaluosActividadEstado } from '../models/gestionAvaluos';

export function useEstadoActividadGestionAvaluos(id_expediente: number) {
  return useQuery<ApiResponse<GestionAvaluosActividadEstado>>({
    queryKey: ['gestion_avaluos', 'estado_actividad', id_expediente],
    queryFn: () => gestionAvaluosService.getEstadoActividad(id_expediente),
    enabled: id_expediente > 0,
  });
}

