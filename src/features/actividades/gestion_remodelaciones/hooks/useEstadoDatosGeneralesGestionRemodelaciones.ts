import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { GestionRemodelacionesDatosGeneralesActividadEstado } from '../models/gestionRemodelacionesDatosGenerales';
import { gestionRemodelacionesService } from '../api/gestionRemodelacionesService';

export function useEstadoDatosGeneralesGestionRemodelaciones(id_expediente: number) {
  return useQuery<ApiResponse<GestionRemodelacionesDatosGeneralesActividadEstado>>({
    queryKey: ['gestion_remodelaciones', 'estado_datos_generales', id_expediente],
    queryFn: () =>
      gestionRemodelacionesService.getEstadoActividadDatosGenerales(id_expediente),
    enabled: id_expediente > 0,
  });
}
