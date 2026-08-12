
import { useQuery } from '@tanstack/react-query';

import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { gestionSegurosService } from '../api/gestionSegurosService';
import type { GestionSegurosActividadEstado } from '../models/gestionSeguros';

export function useEstadoActividadGestionSeguros(id_expediente: number) {
  return useQuery<ApiResponse<GestionSegurosActividadEstado>>({
    queryKey: ['gestion_seguros', 'estado_actividad', id_expediente],
    queryFn: () => gestionSegurosService.getEstadoActividad(id_expediente),
    enabled: id_expediente > 0,
  });
}


