
import { useQuery } from '@tanstack/react-query';

import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { gestionCoberturaService } from '../api/gestionCoberturaService';
import type { GestionCoberturaActividadEstado } from '../models/gestionCobertura';

export function useEstadoActividadGestionCobertura(id_expediente: number) {
  return useQuery<ApiResponse<GestionCoberturaActividadEstado>>({
    queryKey: ['gestion_cobertura', 'estado_actividad', id_expediente],
    queryFn: () => gestionCoberturaService.getEstadoActividad(id_expediente),
    enabled: id_expediente > 0,
  });
}


