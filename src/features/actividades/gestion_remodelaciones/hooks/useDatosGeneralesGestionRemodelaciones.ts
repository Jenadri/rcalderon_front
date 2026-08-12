import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { GestionRemodelacionesDatosGenerales } from '../models/gestionRemodelacionesDatosGenerales';
import { gestionRemodelacionesService } from '../api/gestionRemodelacionesService';

export function useDatosGeneralesGestionRemodelaciones(id_expediente: number) {
  return useQuery<ApiResponse<GestionRemodelacionesDatosGenerales>>({
    queryKey: ['gestion_remodelaciones_datos_generales', id_expediente],
    queryFn: () => gestionRemodelacionesService.getDatosGenerales(id_expediente),
    enabled: id_expediente > 0,
  });
}
